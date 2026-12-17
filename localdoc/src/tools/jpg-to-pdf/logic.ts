import { PDFDocument, degrees, type PDFImage } from 'pdf-lib';
import { ToolError, throwIfAborted, withFile } from '../../core/errors';
import { toBlob } from '../../core/format';
import { PDF_MIME } from '../../core/pdf';
import { readJpegOrientation } from '../../core/exif';
import type { ProgressCb } from '../../core/job';

export interface ImageInput {
  name: string;
  data: Uint8Array; // JPEG or PNG (detected by magic bytes)
}

export interface ImagesToPdfOptions {
  pageSize: 'a4' | 'letter' | 'fit';
  orientation: 'auto' | 'portrait' | 'landscape';
  /** margin in PDF points (1pt = 1/72 in) */
  margin: number;
}

export const PAGE_SIZES = { a4: [595.28, 841.89], letter: [612, 792] } as const;
export const MARGINS = { none: 0, small: 20, big: 40 } as const;

export type ImageKind = 'jpeg' | 'png';
export function detectImageKind(d: Uint8Array): ImageKind | null {
  if (d[0] === 0xff && d[1] === 0xd8) return 'jpeg';
  if (d[0] === 0x89 && d[1] === 0x50 && d[2] === 0x4e && d[3] === 0x47) return 'png';
  return null;
}

/** Fit (w,h) inside a box, preserving aspect ratio. */
export function fitInside(w: number, h: number, boxW: number, boxH: number) {
  const s = Math.min(boxW / w, boxH / h);
  return { width: w * s, height: h * s };
}

export async function imagesToPdf(
  images: ImageInput[],
  options: ImagesToPdfOptions,
  hooks: { onProgress?: ProgressCb; signal?: AbortSignal } = {},
): Promise<Blob> {
  if (images.length === 0) throw new ToolError('invalid_input', 'No images given');
  const out = await PDFDocument.create();
  for (let i = 0; i < images.length; i++) {
    throwIfAborted(hooks.signal);
    const img = images[i]!;
    try {
      const kind = detectImageKind(img.data);
      if (!kind) throw new ToolError('unsupported', 'Only JPG and PNG are supported');
      const embedded: PDFImage = kind === 'jpeg' ? await out.embedJpg(img.data) : await out.embedPng(img.data);
      // EXIF orientation: browsers/phones rotate on display; PDF does not, so rotate when drawing.
      const orientation = kind === 'jpeg' ? readJpegOrientation(img.data) : 1;
      const turn = orientation === 6 ? -90 : orientation === 8 ? 90 : orientation === 3 ? 180 : 0;
      const swap = turn === 90 || turn === -90;
      const dispW = swap ? embedded.height : embedded.width;
      const dispH = swap ? embedded.width : embedded.height;

      let pageW: number;
      let pageH: number;
      if (options.pageSize === 'fit') {
        pageW = dispW + options.margin * 2;
        pageH = dispH + options.margin * 2;
      } else {
        let [w, h] = PAGE_SIZES[options.pageSize] as readonly [number, number];
        const landscape = options.orientation === 'auto' ? dispW > dispH : options.orientation === 'landscape';
        if (landscape) [w, h] = [h, w];
        pageW = w;
        pageH = h;
      }
      const page = out.addPage([pageW, pageH]);
      const box = fitInside(dispW, dispH, pageW - options.margin * 2, pageH - options.margin * 2);
      const bx = (pageW - box.width) / 2;
      const by = (pageH - box.height) / 2;
      // Drawn (unrotated) size, then place so the rotated image lands in the display box.
      const dw = swap ? box.height : box.width;
      const dh = swap ? box.width : box.height;
      if (turn === 0) page.drawImage(embedded, { x: bx, y: by, width: dw, height: dh });
      else if (turn === -90) page.drawImage(embedded, { x: bx, y: by + box.height, width: dw, height: dh, rotate: degrees(-90) });
      else if (turn === 90) page.drawImage(embedded, { x: bx + box.width, y: by, width: dw, height: dh, rotate: degrees(90) });
      else page.drawImage(embedded, { x: bx + box.width, y: by + box.height, width: dw, height: dh, rotate: degrees(180) });
    } catch (e) {
      throw withFile(e, img.name);
    }
    hooks.onProgress?.(((i + 1) / images.length) * 0.95);
    await new Promise((r) => setTimeout(r, 0));
  }
  const bytes = await out.save({ useObjectStreams: true });
  hooks.onProgress?.(1);
  return toBlob(bytes, PDF_MIME);
}
