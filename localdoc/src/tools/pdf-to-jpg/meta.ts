import type { ToolMeta } from '../types';
import { HEAVY_LIMITS } from '../limits';

export const meta: ToolMeta = {
  id: 'pdf2jpg',
  category: 'convert',
  icon: ['M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z', 'M14 3v5h5', 'm8 17 3-3 2 2 2-2'],
  limits: HEAVY_LIMITS,
  related: ['jpg2pdf', 'split', 'compress'],
  content: {
    en: {
      slug: 'pdf-to-jpg',
      name: 'PDF to JPG',
      short: 'Convert PDF pages to JPG or PNG images (ZIP).',
      title: 'PDF to JPG Converter Online Free – PDF to PNG Offline | LocalDoc',
      h1: 'Convert PDF to JPG or PNG',
      description: 'Convert PDF pages to high-quality JPG or PNG images. Choose resolution and pages; multiple pages download as a ZIP. Free, private, no upload.',
      keywords: ['pdf to jpg', 'pdf to png', 'convert pdf to image', 'pdf to image'],
      intro: 'Turn every page (or just some) into an image at up to 300 DPI. Multiple pages are bundled in one ZIP file.',
      steps: ['Add your PDF.', 'Choose JPG or PNG, resolution and which pages.', 'Click “Convert to images” and download the image or ZIP.'],
      faq: [
        { q: 'Which resolution should I choose?', a: '150 DPI is a good default for screens and sharing. 300 DPI is for print but creates large files and uses more memory.' },
        { q: 'JPG or PNG?', a: 'JPG gives much smaller files for photos and scans. PNG is lossless and better for text, diagrams and screenshots.' },
        { q: 'Why is a very large page smaller than expected?', a: 'Browsers limit canvas size (about 16 megapixels on iPhones). Very large pages are scaled down automatically to stay within it.' },
        { q: 'Is my PDF uploaded?', a: 'No. Pages are rendered by your browser with pdf.js; nothing is sent anywhere.' },
      ],
    },
    ms: {
      slug: 'tukar-pdf-ke-jpg',
      name: 'PDF ke JPG',
      short: 'Tukar halaman PDF kepada imej JPG atau PNG (ZIP).',
      title: 'Tukar PDF ke JPG Percuma – PDF ke PNG Tanpa Internet | LocalDoc',
      h1: 'Tukar PDF kepada JPG atau PNG',
      description: 'Tukar halaman PDF kepada imej JPG atau PNG berkualiti tinggi. Pilih resolusi dan halaman; berbilang halaman dimuat turun sebagai ZIP. Percuma, peribadi, tanpa muat naik.',
      keywords: ['tukar pdf ke jpg', 'pdf ke png', 'tukar pdf kepada gambar', 'pdf to jpg'],
      intro: 'Tukar setiap halaman (atau sebahagian sahaja) kepada imej sehingga 300 DPI. Berbilang halaman dibungkus dalam satu fail ZIP.',
      steps: ['Tambah PDF anda.', 'Pilih JPG atau PNG, resolusi dan halaman mana.', 'Klik “Tukar kepada imej” dan muat turun imej atau ZIP.'],
      faq: [
        { q: 'Resolusi mana yang patut saya pilih?', a: '150 DPI ialah pilihan lalai yang baik untuk skrin dan perkongsian. 300 DPI untuk cetakan tetapi menghasilkan fail besar dan menggunakan lebih banyak memori.' },
        { q: 'JPG atau PNG?', a: 'JPG menghasilkan fail jauh lebih kecil untuk foto dan imbasan. PNG tanpa kehilangan kualiti dan lebih baik untuk teks, gambar rajah dan tangkapan skrin.' },
        { q: 'Kenapa halaman yang sangat besar lebih kecil daripada jangkaan?', a: 'Pelayar menghadkan saiz kanvas (kira-kira 16 megapiksel pada iPhone). Halaman yang sangat besar dikecilkan secara automatik untuk kekal dalam had itu.' },
        { q: 'Adakah PDF saya dimuat naik?', a: 'Tidak. Halaman dirender oleh pelayar anda dengan pdf.js; tiada apa-apa dihantar ke mana-mana.' },
      ],
    },
  },
};
