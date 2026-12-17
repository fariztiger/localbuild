// Copies pdf.js CMaps + standard fonts into public/pdfjs so PDFs with
// non-embedded fonts (CJK, Standard-14) render correctly and offline.
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const src = resolve(root, 'node_modules/pdfjs-dist');
const dst = resolve(root, 'public/pdfjs');
mkdirSync(dst, { recursive: true });
for (const dir of ['cmaps', 'standard_fonts']) {
  if (existsSync(resolve(src, dir))) cpSync(resolve(src, dir), resolve(dst, dir), { recursive: true });
}
console.log('[prepare-assets] pdf.js cmaps + standard_fonts copied');
