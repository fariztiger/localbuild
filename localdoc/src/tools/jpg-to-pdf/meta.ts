import type { ToolMeta } from '../types';
import { STANDARD_LIMITS } from '../limits';

export const meta: ToolMeta = {
  id: 'jpg2pdf',
  category: 'convert',
  icon: ['M3 5h18v14H3z', 'm3 16 5-5 4 4 3-3 6 6', 'M9 9.5h.01'],
  limits: STANDARD_LIMITS,
  related: ['pdf2jpg', 'merge', 'compress'],
  content: {
    en: {
      slug: 'jpg-to-pdf',
      name: 'JPG to PDF',
      short: 'Turn JPG, PNG and WebP images into a PDF.',
      title: 'JPG to PDF Converter Online Free – PNG to PDF Offline | LocalDoc',
      h1: 'Convert JPG & PNG images to PDF',
      description: 'Convert JPG, PNG and WebP images to one PDF with page size, orientation and margin options. Free, private, no upload, no watermark.',
      keywords: ['jpg to pdf', 'png to pdf', 'image to pdf', 'convert photos to pdf'],
      intro: 'Combine photos or screenshots into a single PDF. Choose A4, US Letter or fit-to-image pages, orientation and margins.',
      steps: ['Add your images (JPG, PNG or WebP).', 'Drag to reorder and choose page size, orientation and margin.', 'Click “Create PDF” and download.'],
      faq: [
        { q: 'Are images re-compressed?', a: 'JPEG photos are embedded as-is, so quality is not reduced and conversion is fast. PNG images are stored losslessly.' },
        { q: 'Are phone photos rotated correctly?', a: 'Yes. We read the JPEG EXIF orientation and rotate the image when placing it on the page.' },
        { q: 'Which formats work?', a: 'JPG, PNG and WebP. WebP is converted to PNG in your browser first. HEIC (iPhone) photos are not supported by most browsers yet; export them as JPG first.' },
        { q: 'Is my data uploaded?', a: 'No. The PDF is built in your browser and never leaves your device.' },
      ],
    },
    ms: {
      slug: 'tukar-jpg-ke-pdf',
      name: 'JPG ke PDF',
      short: 'Tukar imej JPG, PNG dan WebP kepada PDF.',
      title: 'Tukar JPG ke PDF Percuma – PNG ke PDF Tanpa Internet | LocalDoc',
      h1: 'Tukar imej JPG & PNG ke PDF',
      description: 'Tukar imej JPG, PNG dan WebP kepada satu PDF dengan pilihan saiz halaman, orientasi dan margin. Percuma, peribadi, tanpa muat naik, tanpa watermark.',
      keywords: ['tukar jpg ke pdf', 'png ke pdf', 'gambar ke pdf', 'jpg to pdf'],
      intro: 'Gabungkan foto atau tangkapan skrin menjadi satu PDF. Pilih halaman A4, US Letter atau mengikut imej, orientasi dan margin.',
      steps: ['Tambah imej anda (JPG, PNG atau WebP).', 'Seret untuk menyusun semula dan pilih saiz halaman, orientasi dan margin.', 'Klik “Cipta PDF” dan muat turun.'],
      faq: [
        { q: 'Adakah imej dimampatkan semula?', a: 'Foto JPEG dibenamkan seperti asal, jadi kualiti tidak berkurang dan penukaran pantas. Imej PNG disimpan tanpa kehilangan kualiti.' },
        { q: 'Adakah foto telefon diputar dengan betul?', a: 'Ya. Kami membaca orientasi EXIF JPEG dan memutar imej semasa meletakkannya pada halaman.' },
        { q: 'Format apa yang boleh digunakan?', a: 'JPG, PNG dan WebP. WebP ditukar kepada PNG dalam pelayar anda dahulu. Foto HEIC (iPhone) belum disokong oleh kebanyakan pelayar; eksport sebagai JPG dahulu.' },
        { q: 'Adakah data saya dimuat naik?', a: 'Tidak. PDF dibina dalam pelayar anda dan tidak pernah meninggalkan peranti anda.' },
      ],
    },
  },
};
