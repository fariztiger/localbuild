// Regenerates the committed test fixtures. Run: npm run fixtures
import { PDFDocument, StandardFonts, rgb, PDFName } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import sharp from 'sharp';
import { writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes } from 'node:crypto';

const dir = import.meta.dirname;
const out = (n, d) => writeFileSync(resolve(dir, n), d);

async function textPdf(pages, label) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const p = doc.addPage([595, 842]);
    p.drawText(`${label} – page ${i} of ${pages}`, { x: 50, y: 780, size: 24, font, color: rgb(0, 0, 0) });
  }
  doc.setTitle(label);
  return doc.save();
}

out('sample-3p.pdf', await textPdf(3, 'Sample A'));
out('sample-5p.pdf', await textPdf(5, 'Sample B'));

// Non-Latin text (Cyrillic + Greek + Vietnamese) with an embedded OFL font (Noto Sans).
{
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const fdir = resolve(dir, '../../node_modules/@fontsource/noto-sans/files');
  const lines = [
    ['noto-sans-cyrillic-400-normal.woff', 'Здравствуй, мир! Привет'],
    ['noto-sans-greek-400-normal.woff', 'Γειά σου κόσμε'],
    ['noto-sans-vietnamese-400-normal.woff', 'ếớệ ẩờợ ứữự'],
  ];
  const page = doc.addPage([595, 842]);
  let y = 780;
  for (const [file, text] of lines) {
    const font = await doc.embedFont(readFileSync(resolve(fdir, file)), { subset: true });
    page.drawText(text, { x: 50, y, size: 22, font });
    y -= 40;
  }
  out('unicode.pdf', await doc.save());
}

// "Encrypted" marker: structurally has a trailer /Encrypt dictionary (we cannot encrypt without qpdf).
{
  const doc = await PDFDocument.create();
  doc.addPage();
  const enc = doc.context.obj({ Filter: 'Standard', V: 1, R: 2, P: -4 });
  doc.context.trailerInfo.Encrypt = doc.context.register(enc);
  out('encrypted-marker.pdf', await doc.save());
}

// Corrupt: valid header, truncated/garbled body.
{
  const good = await textPdf(2, 'Corrupt');
  const bad = Buffer.concat([Buffer.from(good.slice(0, Math.floor(good.length / 3))), randomBytes(64)]);
  out('corrupt.pdf', bad);
  out('not-a-pdf.pdf', Buffer.from('this is definitely not a pdf'));
}

// Images (noisy so they are not trivially compressible).
const W = 1000, H = 750;
function noisy() {
  const buf = randomBytes(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    buf[i] = (buf[i] & 0x3f) + Math.floor((x / W) * 190);
    buf[i + 1] = (buf[i + 1] & 0x3f) + Math.floor((y / H) * 190);
    buf[i + 2] = (buf[i + 2] & 0x3f) + 60;
  }
  return buf;
}
const raw = { raw: { width: W, height: H, channels: 3 } };
const jpg = await sharp(noisy(), raw).jpeg({ quality: 95 }).toBuffer();
const png = await sharp(noisy(), raw).png().toBuffer();
out('photo.jpg', jpg);
out('photo.png', png);
// EXIF orientation 6 (rotate 90° CW to display)
out('photo-exif6.jpg', await sharp(noisy(), raw).jpeg({ quality: 90 }).withMetadata({ orientation: 6 }).toBuffer());

// Image-heavy PDF: one JPEG (DCT) + one PNG (Flate).
{
  const doc = await PDFDocument.create();
  const a = await doc.embedJpg(jpg);
  const b = await doc.embedPng(png);
  const p1 = doc.addPage([595, 842]);
  p1.drawImage(a, { x: 20, y: 400, width: 555, height: 416 });
  const p2 = doc.addPage([595, 842]);
  p2.drawImage(b, { x: 20, y: 400, width: 555, height: 416 });
  p2.drawText('Image heavy fixture', { x: 50, y: 100, size: 18 });
  out('image-heavy.pdf', await doc.save());
}
console.log('fixtures written to', dir);
