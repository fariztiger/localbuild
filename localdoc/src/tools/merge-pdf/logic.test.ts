import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { mergePdfs } from './logic';
import { ToolError } from '../../core/errors';
import { blobBytes, extractText, fixture, pageCount } from '../../../tests/helpers/fixtures';

const a = { name: 'a.pdf', data: fixture('sample-3p.pdf') };
const b = { name: 'b.pdf', data: fixture('sample-5p.pdf') };

describe('mergePdfs', () => {
  it('merges in order and keeps all pages', async () => {
    const blob = await mergePdfs([a, b]);
    expect(blob.type).toBe('application/pdf');
    expect(await pageCount(blob)).toBe(8);
    const text = await extractText(await blobBytes(blob));
    expect(text.indexOf('Sample A')).toBeLessThan(text.indexOf('Sample B'));
    const reversed = await extractText(await blobBytes(await mergePdfs([b, a])));
    expect(reversed.indexOf('Sample B')).toBeLessThan(reversed.indexOf('Sample A'));
  });
  it('reports progress up to 1', async () => {
    const seen: number[] = [];
    await mergePdfs([a, b], { onProgress: (p) => seen.push(p) });
    expect(seen.at(-1)).toBe(1);
    expect(seen).toEqual([...seen].sort((x, y) => x - y));
  });
  it('needs at least two inputs', async () => {
    await expect(mergePdfs([a])).rejects.toMatchObject({ code: 'invalid_input' });
  });
  it('flags encrypted PDFs with the file name', async () => {
    const err = await mergePdfs([a, { name: 'secret.pdf', data: fixture('encrypted-marker.pdf') }]).catch((e) => e);
    expect(err).toBeInstanceOf(ToolError);
    expect(err.code).toBe('encrypted');
    expect(err.message).toContain('secret.pdf');
  });
  it.each(['corrupt.pdf', 'not-a-pdf.pdf'])('rejects corrupt input (%s)', async (f) => {
    await expect(mergePdfs([a, { name: f, data: fixture(f) }])).rejects.toMatchObject({ code: 'corrupt' });
  });
  it('supports cancellation', async () => {
    const ac = new AbortController();
    ac.abort();
    await expect(mergePdfs([a, b], { signal: ac.signal })).rejects.toMatchObject({ code: 'cancelled' });
  });
  it('preserves non-Latin text (Cyrillic/Greek/Vietnamese diacritics)', async () => {
    const blob = await mergePdfs([{ name: 'u.pdf', data: fixture('unicode.pdf') }, a]);
    const text = await extractText(await blobBytes(blob));
    expect(text).toContain('Здравствуй');
    expect(text).toContain('Γειά σου');
    expect(text).toContain('ếớệ ẩờợ');
  });
  it('handles a ~50MB input without crashing', async () => {
    const big = await PDFDocument.create();
    big.addPage();
    const junk = new Uint8Array(50 * 1024 * 1024);
    for (let i = 0; i < junk.length; i += 4096) junk[i] = (i / 4096) & 255; // cheap, non-constant
    const ref = big.context.register(big.context.stream(junk));
    big.catalog.set(big.context.obj('Junk') as never, ref);
    const bytes = await big.save();
    expect(bytes.length).toBeGreaterThan(0);
    const blob = await mergePdfs([{ name: 'big.pdf', data: bytes }, a]);
    expect(await pageCount(blob)).toBe(4);
  });
});

describe('real encrypted fixtures', () => {
  it('AES-256 with user password → encrypted error', async () => {
    await expect(mergePdfs([a, { name: 'enc.pdf', data: fixture('encrypted-real.pdf') }])).rejects.toMatchObject({ code: 'encrypted' });
  });
  it('owner-password-only (restricted) PDFs are also reported as encrypted (pdf-lib cannot decrypt)', async () => {
    await expect(mergePdfs([a, { name: 'r.pdf', data: fixture('restricted-empty-password.pdf') }])).rejects.toMatchObject({ code: 'encrypted' });
  });
});
