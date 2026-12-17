import type { ToolMeta } from '../types';
import { HEAVY_LIMITS } from '../limits';

export const meta: ToolMeta = {
  id: 'compress',
  category: 'optimize',
  icon: ['M4 14h6v6', 'M20 10h-6V4', 'M14 10l7-7', 'M3 21l7-7'],
  limits: HEAVY_LIMITS,
  related: ['merge', 'split', 'jpg2pdf'],
  content: {
    en: {
      slug: 'compress-pdf',
      name: 'Compress PDF',
      short: 'Reduce PDF file size and see before/after.',
      title: 'Compress PDF Online Free – Reduce PDF Size Offline | LocalDoc',
      h1: 'Compress PDF files',
      description: 'Reduce PDF file size right in your browser. Choose low, recommended or high compression and see before/after size. Private: no upload, no signup, no watermark.',
      keywords: ['compress pdf', 'reduce pdf size', 'shrink pdf', 'make pdf smaller'],
      intro: 'Shrink PDFs that are heavy with photos or scans so they are easier to email or upload. Text stays sharp and selectable.',
      steps: ['Add your PDF.', 'Pick a compression level.', 'Click “Compress PDF”, compare the sizes and download.'],
      faq: [
        { q: 'How does the compression work?', a: 'The tool finds the images inside your PDF and re-encodes them as JPEG at a lower quality and, if needed, smaller pixel dimensions. Text and vector graphics are untouched, so they remain sharp and selectable.' },
        { q: 'Why did my PDF barely get smaller?', a: 'PDFs that are mostly text, or whose images are already well compressed, have little to gain. If we cannot make the file smaller we give you back the original instead of a bigger file.' },
        { q: 'Which images are optimized?', a: 'JPEG images and plain RGB/grayscale images. Special formats (black-and-white scans using JBIG2/CCITT, CMYK, masked or indexed images) are left as-is.' },
        { q: 'Is my file uploaded?', a: 'No. Compression runs in a background thread in your browser; the file never leaves your device.' },
      ],
    },
    ms: {
      slug: 'kecilkan-saiz-pdf',
      name: 'Kecilkan Saiz PDF',
      short: 'Kurangkan saiz fail PDF dan lihat sebelum/selepas.',
      title: 'Kecilkan Saiz PDF Percuma – Mampat PDF Tanpa Internet | LocalDoc',
      h1: 'Kecilkan saiz fail PDF',
      description: 'Kurangkan saiz fail PDF terus dalam pelayar anda. Pilih pemampatan rendah, disyorkan atau tinggi dan lihat saiz sebelum/selepas. Peribadi: tanpa muat naik, tanpa pendaftaran, tanpa watermark.',
      keywords: ['kecilkan saiz pdf', 'mampat pdf', 'kurangkan saiz pdf', 'compress pdf'],
      intro: 'Kecilkan PDF yang berat dengan foto atau imbasan supaya mudah dihantar melalui e-mel atau dimuat naik. Teks kekal tajam dan boleh dipilih.',
      steps: ['Tambah PDF anda.', 'Pilih tahap pemampatan.', 'Klik “Kecilkan PDF”, bandingkan saiz dan muat turun.'],
      faq: [
        { q: 'Bagaimana pemampatan berfungsi?', a: 'Alat ini mencari imej dalam PDF anda dan mengekod semula sebagai JPEG pada kualiti lebih rendah dan, jika perlu, dimensi piksel lebih kecil. Teks dan grafik vektor tidak disentuh, jadi kekal tajam dan boleh dipilih.' },
        { q: 'Kenapa PDF saya hampir tidak mengecil?', a: 'PDF yang kebanyakannya teks, atau yang imejnya sudah dimampatkan dengan baik, tidak banyak yang boleh dikurangkan. Jika kami tidak dapat mengecilkan fail, kami pulangkan fail asal dan bukannya fail yang lebih besar.' },
        { q: 'Imej jenis apa yang dioptimumkan?', a: 'Imej JPEG dan imej RGB/skala kelabu biasa. Format khas (imbasan hitam-putih JBIG2/CCITT, CMYK, imej bertopeng atau berindeks) dibiarkan.' },
        { q: 'Adakah fail saya dimuat naik?', a: 'Tidak. Pemampatan berjalan dalam thread latar belakang pelayar anda; fail tidak pernah meninggalkan peranti anda.' },
      ],
    },
  },
};
