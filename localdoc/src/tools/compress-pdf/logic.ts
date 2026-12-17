/**
 * PDF compression by *image-stream recompression* (keeps text + vectors selectable/sharp):
 *   1. find embedded raster images (DCT/JPEG, and simple Flate RGB/Gray),
 *   2. re-encode them as JPEG at the preset quality / max dimension,
 *   3. keep the new stream only if it is meaningfully smaller,
 *   4. re-save with object streams. If the result is not smaller, return the original.
 * The pixel codec is injected so this stays pure and unit-testable (canvas codec in the browser, sharp in tests).
 */
import { PDFArray, PDFBool, PDFDict, PDFName, PDFNumber, PDFRawStream, type PDFContext } from 'pdf-lib';
import { unzlibSync } from 'fflate';
import { throwIfAborted } from '../../core/errors';
import { toBlob } from '../../core/format';
import { loadPdfLib, PDF_MIME } from '../../core/pdf';
import { pngUnpredict } from './png-predictor';
import type { ProgressCb } from '../../core/job';

export type Preset = 'low' | 'medium' | 'high';
/** low = gentle (best quality) · medium = balanced · high = smallest file */
export const PRESETS: Record<Preset, { quality: number; maxDim: number }> = {
  low: { quality: 0.85, maxDim: 3000 },
  medium: { quality: 0.7, maxDim: 2000 },
  high: { quality: 0.5, maxDim: 1400 },
};

export interface EncodeOptions {
  quality: number;
  maxDim: number;
  /** Decoded JPEG dimensions must match the PDF dictionary, otherwise skip (guards EXIF/rotation surprises). */
  expect?: { width: number; height: number };
}
export interface EncodedImage {
  data: Uint8Array;
  width: number;
  height: number;
  channels: 1 | 3;
}
export interface ImageCodec {
  recompressJpeg(jpeg: Uint8Array, o: EncodeOptions): Promise<EncodedImage | null>;
  encodeRaw(pixels: Uint8Array, width: number, height: number, channels: 1 | 3, o: EncodeOptions): Promise<EncodedImage | null>;
}

export interface CompressResult {
  blob: Blob;
  originalSize: number;
  newSize: number;
  imagesFound: number;
  imagesOptimized: number;
  /** true when no smaller file could be produced and the original bytes were returned */
  keptOriginal: boolean;
}

const MIN_IMAGE_BYTES = 20_000;
const MAX_RAW_PIXELS = 40_000_000;
const N = PDFName.of;

function lookupName(ctx: PDFContext, dict: PDFDict, key: string): string | undefined {
  const v = ctx.lookup(dict.get(N(key)));
  return v instanceof PDFName ? v.toString() : undefined;
}
function lookupNum(ctx: PDFContext, dict: PDFDict, key: string): number | undefined {
  const v = ctx.lookup(dict.get(N(key)));
  return v instanceof PDFNumber ? v.asNumber() : undefined;
}

function singleFilter(ctx: PDFContext, dict: PDFDict): string | undefined {
  const f = ctx.lookup(dict.get(N('Filter')));
  if (f instanceof PDFName) return f.toString();
  if (f instanceof PDFArray && f.size() === 1) {
    const e = ctx.lookup(f.get(0));
    return e instanceof PDFName ? e.toString() : undefined;
  }
  return undefined;
}

function channelsOf(ctx: PDFContext, dict: PDFDict): 1 | 3 | null {
  const cs = ctx.lookup(dict.get(N('ColorSpace')));
  if (cs instanceof PDFName) {
    const s = cs.toString();
    return s === '/DeviceRGB' ? 3 : s === '/DeviceGray' ? 1 : null;
  }
  if (cs instanceof PDFArray) {
    const kind = ctx.lookup(cs.get(0));
    if (!(kind instanceof PDFName)) return null;
    const k = kind.toString();
    if (k === '/CalRGB') return 3;
    if (k === '/CalGray') return 1;
    if (k === '/ICCBased') {
      const prof = ctx.lookup(cs.get(1));
      const n = prof && 'dict' in prof ? (prof as PDFRawStream).dict.get(N('N')) : undefined;
      const num = n instanceof PDFNumber ? n.asNumber() : undefined;
      return num === 3 ? 3 : num === 1 ? 1 : null;
    }
  }
  return null;
}

function decodeParms(ctx: PDFContext, dict: PDFDict): PDFDict | undefined {
  let p = ctx.lookup(dict.get(N('DecodeParms')));
  if (p instanceof PDFArray) p = ctx.lookup(p.get(0));
  return p instanceof PDFDict ? p : undefined;
}

export async function compressPdf(
  data: Uint8Array,
  opts: { preset: Preset; codec: ImageCodec; onProgress?: ProgressCb; signal?: AbortSignal },
): Promise<CompressResult> {
  const { preset, codec, onProgress, signal } = opts;
  const { quality, maxDim } = PRESETS[preset];
  const doc = await loadPdfLib(data);
  const ctx = doc.context;

  const images = ctx
    .enumerateIndirectObjects()
    .filter(([, o]) => o instanceof PDFRawStream && lookupName(ctx, o.dict, 'Subtype') === '/Image') as [import('pdf-lib').PDFRef, PDFRawStream][];

  let optimized = 0;
  for (let i = 0; i < images.length; i++) {
    throwIfAborted(signal);
    const [ref, stream] = images[i]!;
    try {
      if (await tryRecompress(ctx, ref, stream, codec, { quality, maxDim })) optimized++;
    } catch {
      /* skip images we cannot handle; never fail the whole file because of one image */
    }
    onProgress?.(((i + 1) / Math.max(1, images.length)) * 0.9);
  }

  throwIfAborted(signal);
  const saved = await doc.save({ useObjectStreams: true });
  onProgress?.(1);
  const keepOriginal = saved.length >= data.length;
  return {
    blob: toBlob(keepOriginal ? data : saved, PDF_MIME),
    originalSize: data.length,
    newSize: keepOriginal ? data.length : saved.length,
    imagesFound: images.length,
    imagesOptimized: optimized,
    keptOriginal: keepOriginal,
  };
}

async function tryRecompress(ctx: PDFContext, ref: import('pdf-lib').PDFRef, stream: PDFRawStream, codec: ImageCodec, o: { quality: number; maxDim: number }): Promise<boolean> {
  const dict = stream.dict;
  const bool = (k: string) => {
    const v = ctx.lookup(dict.get(N(k)));
    return v instanceof PDFBool ? v.asBoolean() : false;
  };
  if (bool('ImageMask') || dict.has(N('Mask')) || dict.has(N('Decode'))) return false;
  const inData = lookupNum(ctx, dict, 'SMaskInData');
  if (inData) return false;
  const width = lookupNum(ctx, dict, 'Width');
  const height = lookupNum(ctx, dict, 'Height');
  const bpc = lookupNum(ctx, dict, 'BitsPerComponent');
  const channels = channelsOf(ctx, dict);
  const filter = singleFilter(ctx, dict);
  const original = stream.getContents();
  if (!width || !height || bpc !== 8 || !channels || original.length < MIN_IMAGE_BYTES) return false;

  let enc: EncodedImage | null = null;
  if (filter === '/DCTDecode') {
    enc = await codec.recompressJpeg(original, { ...o, expect: { width, height } });
  } else if (filter === '/FlateDecode') {
    if (width * height > MAX_RAW_PIXELS) return false;
    let raw: Uint8Array = unzlibSync(original);
    const parms = decodeParms(ctx, dict);
    const predictor = parms ? (lookupNum(ctx, parms, 'Predictor') ?? 1) : 1;
    if (predictor >= 10) {
      const columns = (parms && lookupNum(ctx, parms, 'Columns')) || 1;
      const colors = (parms && lookupNum(ctx, parms, 'Colors')) || 1;
      if (columns !== width || colors !== channels) return false;
      const un = pngUnpredict(raw, columns, colors);
      if (!un) return false;
      raw = un;
    } else if (predictor !== 1) return false;
    if (raw.length < width * height * channels) return false;
    enc = await codec.encodeRaw(raw.subarray(0, width * height * channels), width, height, channels, o);
  } else return false;

  if (!enc || enc.data.length >= original.length * 0.9) return false;

  const next = PDFDict.withContext(ctx);
  const drop = new Set(['/Filter', '/DecodeParms', '/Length', '/ColorSpace', '/Width', '/Height', '/BitsPerComponent', '/DL']);
  for (const [k, v] of dict.entries()) if (!drop.has(k.toString())) next.set(k, v);
  next.set(N('Width'), PDFNumber.of(enc.width));
  next.set(N('Height'), PDFNumber.of(enc.height));
  next.set(N('BitsPerComponent'), PDFNumber.of(8));
  next.set(N('ColorSpace'), N(enc.channels === 3 ? 'DeviceRGB' : 'DeviceGray'));
  next.set(N('Filter'), N('DCTDecode'));
  ctx.assign(ref, PDFRawStream.of(next, enc.data));
  return true;
}
