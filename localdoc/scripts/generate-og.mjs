// Generates PWA icons and the default OpenGraph image from inline SVG using sharp.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
mkdirSync(resolve(root, 'public/icons'), { recursive: true });
mkdirSync(resolve(root, 'public/og'), { recursive: true });

const icon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
<rect width="512" height="512" rx="112" fill="#4f46e5"/>
<path d="M150 96h150l82 82v238a32 32 0 0 1-32 32H150a32 32 0 0 1-32-32V128a32 32 0 0 1 32-32z" fill="#fff"/>
<path d="M300 96v82h82z" fill="#c7d2fe"/>
<path d="M256 250v110m-48-48 48 48 48-48" stroke="#4f46e5" stroke-width="28" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f46e5"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
<text x="80" y="260" font-family="Helvetica, Arial, sans-serif" font-size="92" font-weight="700" fill="#fff">LocalDoc</text>
<text x="80" y="350" font-family="Helvetica, Arial, sans-serif" font-size="44" fill="#e0e7ff">Free PDF &amp; image tools</text>
<text x="80" y="420" font-family="Helvetica, Arial, sans-serif" font-size="44" fill="#e0e7ff">Your files never leave your device.</text>
<text x="80" y="540" font-family="Helvetica, Arial, sans-serif" font-size="32" fill="#c7d2fe">Merge · Split · Compress · Convert — 100% in your browser</text>
</svg>`;

try {
  await sharp(Buffer.from(icon(192))).png().toFile(resolve(root, 'public/icons/icon-192.png'));
  await sharp(Buffer.from(icon(512))).png().toFile(resolve(root, 'public/icons/icon-512.png'));
  await sharp(Buffer.from(og)).png().toFile(resolve(root, 'public/og/default.png'));
  console.log('[generate-og] icons + og image written');
} catch (e) {
  console.warn('[generate-og] failed:', e.message);
  process.exitCode = 1;
}
