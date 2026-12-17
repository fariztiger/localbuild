import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { detectImageKind, fitInside, imagesToPdf, MARGINS, PAGE_SIZES } from './logic';
import { readJpegOrientation } from '../../core/exif';
import { blobBytes, fixture } from '../../../tests/helpers/fixtures';

const jpg = { name: 'photo.jpg', data: fixture('photo.jpg') }; // 1000x750 landscape
const png = { name: 'photo.png', data: fixture('photo.png') };
const exif6 = { name: 'exif6.jpg', data: fixture('photo-exif6.jpg') };

const sizes = async (b: Blob) => (await PDFDocument.load(await blobBytes(b))).getPages().map((p) => p.getSize());

describe('helpers', () => {
  it('detects kinds', () => {
    expect(detectImageKind(jpg.data)).toBe('jpeg');
    expect(detectImageKind(png.data)).toBe('png');
    expect(detectImageKind(new Uint8Array([1, 2, 3]))).toBeNull();
  });
  it('reads EXIF orientation', () => {
    expect(readJpegOrientation(jpg.data)).toBe(1);
    expect(readJpegOrientation(exif6.data)).toBe(6);
  });
  it('fitInside preserves aspect ratio', () => {
    expect(fitInside(200, 100, 100, 100)).toEqual({ width: 100, height: 50 });
  });
});

describe('imagesToPdf', () => {
  it('A4 auto orientation: landscape image → landscape page', async () => {
    const s = await sizes(await imagesToPdf([jpg, png], { pageSize: 'a4', orientation: 'auto', margin: MARGINS.small }));
    expect(s).toHaveLength(2);
    expect(s[0]!.width).toBeCloseTo(PAGE_SIZES.a4[1], 1);
    expect(s[0]!.height).toBeCloseTo(PAGE_SIZES.a4[0], 1);
  });
  it('forced portrait', async () => {
    const [s] = await sizes(await imagesToPdf([jpg], { pageSize: 'letter', orientation: 'portrait', margin: 0 }));
    expect(s).toEqual({ width: 612, height: 792 });
  });
  it('fit = image size + margins', async () => {
    const [s] = await sizes(await imagesToPdf([jpg], { pageSize: 'fit', orientation: 'auto', margin: 10 }));
    expect(s!.width).toBe(1020);
    expect(s!.height).toBe(770);
  });
  it('EXIF-rotated JPEG uses its displayed (swapped) dimensions', async () => {
    const [s] = await sizes(await imagesToPdf([exif6], { pageSize: 'fit', orientation: 'auto', margin: 0 }));
    expect(s).toEqual({ width: 750, height: 1000 });
  });
  it('rejects unsupported data with the file name', async () => {
    const err = await imagesToPdf([{ name: 'x.gif', data: new Uint8Array([71, 73, 70, 56]) }], { pageSize: 'a4', orientation: 'auto', margin: 0 }).catch((e) => e);
    expect(err.code).toBe('unsupported');
    expect(err.message).toContain('x.gif');
  });
  it('rejects empty list', async () => {
    await expect(imagesToPdf([], { pageSize: 'a4', orientation: 'auto', margin: 0 })).rejects.toMatchObject({ code: 'invalid_input' });
  });
});
