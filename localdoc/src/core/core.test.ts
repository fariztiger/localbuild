import { describe, expect, it } from 'vitest';
import { ToolError, normalizeError } from './errors';
import { checkSize, resolveLimits, MB } from './limits';
import { baseName, formatBytes, fmt, uniqueName } from './format';
import { en } from '../i18n/en';
import { ms } from '../i18n/ms';

describe('errors', () => {
  it('survives a Comlink-style round trip (only name+message kept)', () => {
    const e = new ToolError('encrypted', 'x');
    const clone = Object.assign(new Error(e.message), { name: e.name });
    expect(normalizeError(clone).code).toBe('encrypted');
  });
  it('maps common failures', () => {
    expect(normalizeError({ name: 'PasswordException', message: 'No password given' }).code).toBe('encrypted');
    expect(normalizeError(new RangeError('Array buffer allocation failed')).code).toBe('oom');
    expect(normalizeError(new Error('Failed to parse PDF document')).code).toBe('corrupt');
    expect(normalizeError({ name: 'AbortError', message: '' }).code).toBe('cancelled');
    expect(normalizeError('weird').code).toBe('unknown');
  });
});

describe('limits', () => {
  it('uses stricter limits on mobile', () => {
    const d = resolveLimits(undefined, false);
    const m = resolveLimits(undefined, true);
    expect(d.maxBytes).toBe(100 * MB);
    expect(m.maxBytes).toBe(50 * MB);
    expect(checkSize(30 * MB, d)).toBe('ok');
    expect(checkSize(30 * MB, m)).toBe('warn');
    expect(checkSize(60 * MB, m)).toBe('block');
  });
});

describe('format helpers', () => {
  it('formats', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(fmt('{a} of {b}', { a: 1, b: 2 })).toBe('1 of 2');
    expect(baseName('my file.final.pdf')).toBe('my file.final');
    const used = new Set<string>();
    expect([uniqueName('a.pdf', used), uniqueName('a.pdf', used)]).toEqual(['a.pdf', 'a-2.pdf']);
  });
});

describe('i18n', () => {
  const keys = (o: unknown, p = ''): string[] =>
    typeof o === 'object' && o !== null
      ? Object.entries(o).flatMap(([k, v]) => keys(v, p ? `${p}.${k}` : k))
      : [p];
  it('EN and BM have identical keys', () => {
    expect(keys(ms).sort()).toEqual(keys(en).sort());
  });
  it('BM has no empty strings and keeps placeholders', () => {
    const flat = (o: unknown): string[] => (typeof o === 'object' && o !== null ? Object.values(o).flatMap(flat) : [String(o)]);
    expect(flat(ms).every((s) => s.length > 0)).toBe(true);
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    const e = flat(en);
    const m = flat(ms);
    e.forEach((s, i) => expect(ph(m[i]!)).toBe(ph(s)));
  });
});
