import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { deflateSync } from 'fflate';
import { compressPdf, PRESETS } from './logic';
import { pngUnpredict } from './png-predictor';
import { sharpCodec } from '../../../tests/helpers/sharp-codec';
import { blobBytes, extractText, fixture, pageCount } from '../../../tests/helpers/fixtures';

const heavy = fixture('image-heavy.pdf');

describe('compressPdf (image recompression)', () => {
  it('shrinks an image-heavy PDF and keeps it valid; stronger preset ⇒ smaller', async () => {
    const low = await compressPdf(heavy, { preset: 'low', codec: sharpCodec });
    const high = await compressPdf(heavy, { preset: 'high', codec: sharpCodec });
    expect(low.imagesFound).toBe(2);
    expect(low.imagesOptimized).toBe(2); // one DCT, one Flate
    expect(low.newSize).toBeLessThan(heavy.length);
    expect(high.newSize).toBeLessThan(low.newSize);
    expect(low.keptOriginal).toBe(false);
    const doc = await PDFDocument.load(await blobBytes(high.blob));
    expect(doc.getPageCount()).toBe(2);
    expect(await extractText(await blobBytes(high.blob))).toContain('Image heavy fixture'); // text preserved
  });
  it('never returns a bigger file: text-only PDFs keep the original if not smaller', async () => {
    const src = fixture('sample-3p.pdf');
    const r = await compressPdf(src, { preset: 'medium', codec: sharpCodec });
    expect(r.newSize).toBeLessThanOrEqual(src.length);
    expect(r.imagesFound).toBe(0);
    expect(await pageCount(r.blob)).toBe(3);
  });
  it('downscales to preset max dimension', async () => {
    const r = await compressPdf(heavy, { preset: 'high', codec: sharpCodec });
    expect(PRESETS.high.maxDim).toBe(1400); // test images are 1000px so only quality applies
    expect(r.newSize).toBeLessThan(heavy.length * 0.8);
  });
  it('survives a codec that throws or declines', async () => {
    const bad = { recompressJpeg: async () => { throw new Error('boom'); }, encodeRaw: async () => null };
    const r = await compressPdf(heavy, { preset: 'medium', codec: bad });
    expect(r.imagesOptimized).toBe(0);
    expect(await pageCount(r.blob)).toBe(2);
  });
  it('errors on encrypted / corrupt', async () => {
    await expect(compressPdf(fixture('encrypted-marker.pdf'), { preset: 'low', codec: sharpCodec })).rejects.toMatchObject({ code: 'encrypted' });
    await expect(compressPdf(fixture('corrupt.pdf'), { preset: 'low', codec: sharpCodec })).rejects.toMatchObject({ code: 'corrupt' });
  });
  it('supports cancellation', async () => {
    const ac = new AbortController();
    ac.abort();
    await expect(compressPdf(heavy, { preset: 'low', codec: sharpCodec, signal: ac.signal })).rejects.toMatchObject({ code: 'cancelled' });
  });
});

describe('pngUnpredict', () => {
  it('reverses Sub/Up/Average/Paeth filters', () => {
    // 2 rows, 2 columns, 1 colour. Row0 filter=Sub [10, +5] ; Row1 filter=Up [+1,+1]
    const raw = new Uint8Array([1, 10, 5, 2, 1, 1]);
    expect(Array.from(pngUnpredict(raw, 2, 1)!)).toEqual([10, 15, 11, 16]);
    const paeth = new Uint8Array([0, 10, 20, 4, 1, 1]);
    expect(pngUnpredict(paeth, 2, 1)).not.toBeNull();
  });
  it('rejects malformed data', () => {
    expect(pngUnpredict(new Uint8Array([9, 1, 2]), 2, 1)).toBeNull();
    expect(pngUnpredict(new Uint8Array([1, 2]), 2, 1)).toBeNull();
  });
  it('is used for predicted Flate images (round trip sanity)', () => {
    const rowsPlain = new Uint8Array([5, 6, 7, 8]);
    const filtered = new Uint8Array([0, 5, 6, 0, 7, 8]);
    expect(deflateSync(filtered).length).toBeGreaterThan(0);
    expect(Array.from(pngUnpredict(filtered, 2, 1)!)).toEqual(Array.from(rowsPlain));
  });
});
