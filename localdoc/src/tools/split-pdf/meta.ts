import type { ToolMeta } from '../types';
import { STANDARD_LIMITS } from '../limits';

export const meta: ToolMeta = {
  id: 'split',
  category: 'organize',
  icon: ['M12 3v18', 'M4 6h5v12H4z', 'M15 6h5v12h-5z'],
  limits: STANDARD_LIMITS,
  related: ['merge', 'organize', 'pdf2jpg'],
  content: {
    en: {
      slug: 'split-pdf',
      name: 'Split PDF',
      short: 'Split by range, extract pages, or every N pages.',
      title: 'Split PDF Online Free – Extract Pages from PDF | LocalDoc',
      h1: 'Split a PDF or extract pages',
      description: 'Split a PDF by page range, extract selected pages or cut it every N pages. Runs in your browser – free, private, no upload, no watermark.',
      keywords: ['split pdf', 'extract pages from pdf', 'separate pdf pages', 'pdf splitter'],
      intro: 'Pull out the pages you need or cut a large PDF into smaller files. Multiple results are bundled in a ZIP.',
      steps: ['Add a PDF.', 'Choose a mode: page ranges (1-3, 5), click pages to extract, or every N pages.', 'Click the button and download the PDF or ZIP.'],
      faq: [
        { q: 'Is my file uploaded?', a: 'No. Splitting happens entirely in your browser; nothing is sent to a server.' },
        { q: 'How do I write page ranges?', a: 'Use commas and dashes, e.g. “1-3, 5, 8-” (8- means page 8 to the end). Each range becomes its own PDF unless you tick “Merge all ranges into one PDF”.' },
        { q: 'What do I get when the result has many files?', a: 'A ZIP archive containing one PDF per range or chunk, named in order.' },
        { q: 'Does it work on a phone?', a: 'Yes. On phones we limit files to 50 MB to avoid running out of memory.' },
      ],
    },
    ms: {
      slug: 'pisah-pdf',
      name: 'Pisah PDF',
      short: 'Pisah mengikut julat, ekstrak halaman, atau setiap N halaman.',
      title: 'Pisah PDF Percuma – Ekstrak Halaman daripada PDF | LocalDoc',
      h1: 'Pisah PDF atau ekstrak halaman',
      description: 'Pisahkan PDF mengikut julat halaman, ekstrak halaman terpilih atau potong setiap N halaman. Berjalan dalam pelayar anda – percuma, peribadi, tanpa muat naik, tanpa watermark.',
      keywords: ['pisah pdf', 'ekstrak halaman pdf', 'asingkan halaman pdf', 'potong pdf'],
      intro: 'Ambil halaman yang anda perlukan atau potong PDF besar kepada fail yang lebih kecil. Hasil berbilang fail dibungkus dalam ZIP.',
      steps: ['Tambah satu PDF.', 'Pilih mod: julat halaman (1-3, 5), klik halaman untuk diekstrak, atau setiap N halaman.', 'Klik butang dan muat turun PDF atau ZIP.'],
      faq: [
        { q: 'Adakah fail saya dimuat naik?', a: 'Tidak. Pemisahan berlaku sepenuhnya dalam pelayar anda; tiada apa-apa dihantar ke pelayan.' },
        { q: 'Bagaimana menulis julat halaman?', a: 'Guna koma dan sempang, cth. “1-3, 5, 8-” (8- bermaksud halaman 8 hingga akhir). Setiap julat menjadi PDF tersendiri melainkan anda tandakan “Gabungkan semua julat dalam satu PDF”.' },
        { q: 'Apa yang saya dapat jika hasilnya banyak fail?', a: 'Arkib ZIP yang mengandungi satu PDF bagi setiap julat atau bahagian, dinamakan mengikut turutan.' },
        { q: 'Adakah ia berfungsi pada telefon?', a: 'Ya. Pada telefon kami hadkan fail kepada 50 MB untuk mengelakkan kehabisan memori.' },
      ],
    },
  },
};
