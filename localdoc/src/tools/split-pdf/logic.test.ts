import { describe, expect, it } from 'vitest';
import { unzipSync } from 'fflate';
import { planSplit, splitPdf } from './logic';
import { parsePageRanges } from '../../core/ranges';
import { blobBytes, extractText, fixture, pageCount } from '../../../tests/helpers/fixtures';

const five = fixture('sample-5p.pdf');

describe('parsePageRanges', () => {
  it('parses lists, ranges and open ends', () => {
    expect(parsePageRanges('1-2, 4', 5)).toEqual([[1, 2], [4]]);
    expect(parsePageRanges('3-', 5)).toEqual([[3, 4, 5]]);
    expect(parsePageRanges('-2', 5)).toEqual([[1, 2]]);
    expect(parsePageRanges('1 - 3', 5)).toEqual([[1, 2, 3]]);
  });
  it.each(['', 'abc', '0', '6', '3-2', '1-9', '-'])('rejects %j', (s) => {
    expect(() => parsePageRanges(s, 5)).toThrowError();
  });
});

describe('planSplit', () => {
  it('every N', () => expect(planSplit({ mode: 'every', n: 2 }, 5)).toEqual([[1, 2], [3, 4], [5]]));
  it('rejects bad N', () => expect(() => planSplit({ mode: 'every', n: 0 }, 5)).toThrow());
  it('extract dedupes and sorts', () => expect(planSplit({ mode: 'extract', pages: [3, 1, 3] }, 5)).toEqual([[1, 3]]));
  it('extract rejects out of range / empty', () => {
    expect(() => planSplit({ mode: 'extract', pages: [9] }, 5)).toThrow();
    expect(() => planSplit({ mode: 'extract', pages: [] }, 5)).toThrow();
  });
});

describe('splitPdf', () => {
  it('extract → single PDF with the chosen pages', async () => {
    const r = await splitPdf(five, { mode: 'extract', pages: [2, 4] });
    expect(r.fileCount).toBe(1);
    expect(r.blob.type).toBe('application/pdf');
    expect(await pageCount(r.blob)).toBe(2);
    const t = await extractText(await blobBytes(r.blob));
    expect(t).toContain('page 2 of 5');
    expect(t).toContain('page 4 of 5');
    expect(t).not.toContain('page 3 of 5');
  });
  it('ranges → zip with one PDF per range', async () => {
    const r = await splitPdf(five, { mode: 'ranges', ranges: '1-2,5' }, { baseName: 'doc' });
    expect(r.fileCount).toBe(2);
    const files = unzipSync(await blobBytes(r.blob));
    expect(Object.keys(files)).toEqual(['doc_01_p1-2.pdf', 'doc_02_p5.pdf']);
    expect(await pageCount(files['doc_01_p1-2.pdf']!)).toBe(2);
  });
  it('ranges with mergeIntoOne → single PDF', async () => {
    const r = await splitPdf(five, { mode: 'ranges', ranges: '1,3-4', mergeIntoOne: true });
    expect(r.fileCount).toBe(1);
    expect(await pageCount(r.blob)).toBe(3);
  });
  it('every 2 → 3 files', async () => {
    const r = await splitPdf(five, { mode: 'every', n: 2 });
    expect(r.fileCount).toBe(3);
    expect(Object.keys(unzipSync(await blobBytes(r.blob)))).toHaveLength(3);
  });
  it('errors: encrypted, corrupt, bad range', async () => {
    await expect(splitPdf(fixture('encrypted-marker.pdf'), { mode: 'every', n: 1 })).rejects.toMatchObject({ code: 'encrypted' });
    await expect(splitPdf(fixture('corrupt.pdf'), { mode: 'every', n: 1 })).rejects.toMatchObject({ code: 'corrupt' });
    await expect(splitPdf(five, { mode: 'ranges', ranges: '9' })).rejects.toMatchObject({ code: 'invalid_input' });
  });
});
