import { unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { pdfToImages, type PageRenderer } from './logic';
import { blobBytes } from '../../../tests/helpers/fixtures';

const fakeRenderer = (numPages: number): PageRenderer => ({
  numPages,
  render: async (p, o) => new TextEncoder().encode(`${o.format}-${p}-${o.scale}`),
});

describe('pdfToImages', () => {
  it('single page → raw image blob', async () => {
    const r = await pdfToImages(fakeRenderer(3), { format: 'png', scale: 2, quality: 1, pages: [2] });
    expect(r.extension).toBe('png');
    expect(r.blob.type).toBe('image/png');
    expect(await r.blob.text()).toBe('png-2-2');
  });
  it('multi page → zip with padded names', async () => {
    const r = await pdfToImages(fakeRenderer(12), { format: 'jpeg', scale: 1, quality: 0.8, pages: [1, 2, 12], baseName: 'doc' });
    expect(r.extension).toBe('zip');
    expect(Object.keys(unzipSync(await blobBytes(r.blob)))).toEqual(['doc-01.jpg', 'doc-02.jpg', 'doc-12.jpg']);
  });
  it('validates pages + supports cancel + progress', async () => {
    await expect(pdfToImages(fakeRenderer(2), { format: 'png', scale: 1, quality: 1, pages: [3] })).rejects.toMatchObject({ code: 'invalid_input' });
    await expect(pdfToImages(fakeRenderer(2), { format: 'png', scale: 1, quality: 1, pages: [] })).rejects.toMatchObject({ code: 'invalid_input' });
    const ac = new AbortController();
    ac.abort();
    await expect(pdfToImages(fakeRenderer(2), { format: 'png', scale: 1, quality: 1, pages: [1, 2] }, { signal: ac.signal })).rejects.toMatchObject({ code: 'cancelled' });
    const seen: number[] = [];
    await pdfToImages(fakeRenderer(2), { format: 'png', scale: 1, quality: 1, pages: [1, 2] }, { onProgress: (p) => seen.push(p) });
    expect(seen.at(-1)).toBe(1);
  });
});
