import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { organizePdf } from './logic';
import { blobBytes, extractText, fixture, pageCount } from '../../../tests/helpers/fixtures';

const five = fixture('sample-5p.pdf');

describe('organizePdf', () => {
  it('reorders, deletes and rotates', async () => {
    const blob = await organizePdf(five, [
      { index: 4, rotate: 0 },
      { index: 0, rotate: 90 },
      { index: 2, rotate: -90 },
    ]);
    const doc = await PDFDocument.load(await blobBytes(blob));
    expect(doc.getPageCount()).toBe(3);
    expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([0, 90, 270]);
    const t = await extractText(await blobBytes(blob));
    expect(t.indexOf('page 5 of 5')).toBeLessThan(t.indexOf('page 1 of 5'));
    expect(t).not.toContain('page 2 of 5');
  });
  it('accumulates rotation on already rotated pages', async () => {
    const once = await blobBytes(await organizePdf(five, [{ index: 0, rotate: 270 }]));
    const twice = await PDFDocument.load(await blobBytes(await organizePdf(once, [{ index: 0, rotate: 180 }])));
    expect(twice.getPage(0).getRotation().angle).toBe(90);
  });
  it('rejects empty result and bad indexes', async () => {
    await expect(organizePdf(five, [])).rejects.toMatchObject({ code: 'invalid_input' });
    await expect(organizePdf(five, [{ index: 9, rotate: 0 }])).rejects.toMatchObject({ code: 'invalid_input' });
    await expect(organizePdf(five, [{ index: 0, rotate: 45 }])).rejects.toMatchObject({ code: 'invalid_input' });
  });
  it('keeps page count when only rotating', async () => {
    expect(await pageCount(await organizePdf(five, [0, 1, 2, 3, 4].map((index) => ({ index, rotate: 90 }))))).toBe(5);
  });
  it('handles encrypted/corrupt input', async () => {
    await expect(organizePdf(fixture('encrypted-marker.pdf'), [{ index: 0, rotate: 0 }])).rejects.toMatchObject({ code: 'encrypted' });
    await expect(organizePdf(fixture('corrupt.pdf'), [{ index: 0, rotate: 0 }])).rejects.toMatchObject({ code: 'corrupt' });
  });
});
