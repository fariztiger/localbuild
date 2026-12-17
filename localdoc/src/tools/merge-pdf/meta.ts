import type { ToolMeta } from '../types';
import { STANDARD_LIMITS } from '../limits';

export const meta: ToolMeta = {
  id: 'merge',
  category: 'organize',
  icon: ['M8 7h8M8 12h8M8 17h5', 'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z'],
  limits: STANDARD_LIMITS,
  related: ['split', 'organize', 'compress'],
  content: {
    en: {
      slug: 'merge-pdf',
      name: 'Merge PDF',
      short: 'Combine several PDFs into one, in any order.',
      title: 'Merge PDF Online Free – Combine PDF Files Offline | LocalDoc',
      h1: 'Merge PDF files',
      description: 'Combine multiple PDF files into one document in your browser. Drag to reorder, see page thumbnails. Free, no upload, no signup, no watermark.',
      keywords: ['merge pdf', 'combine pdf', 'join pdf files', 'merge pdf offline'],
      intro: 'Combine two or more PDFs into a single file. Everything happens on your device, so confidential documents stay private.',
      steps: ['Add your PDF files (drag & drop, choose, or paste).', 'Drag the thumbnails or use the arrows to set the order.', 'Click “Merge PDFs” and download the combined file.'],
      faq: [
        { q: 'Are my PDFs uploaded to a server?', a: 'No. Merging runs inside your browser with WebAssembly and JavaScript. Your files never leave your device and the tool even works offline after the first visit.' },
        { q: 'Is there a limit on the number of files or pages?', a: 'There is no page limit and no daily limit. The practical limit is your device memory: we warn from 50 MB total on desktop (25 MB on phones) and stop at 100 MB (50 MB on phones).' },
        { q: 'Can I merge password-protected PDFs?', a: 'Not yet. PDFs that are encrypted or have restrictions are detected and shown with an error. Remove the protection first, then merge.' },
        { q: 'Will the merged PDF keep bookmarks and form fields?', a: 'Pages, text, images and fonts are kept. Document-level features such as bookmarks (outlines) and some interactive form data may not be carried over.' },
      ],
    },
    ms: {
      slug: 'gabung-pdf',
      name: 'Gabung PDF',
      short: 'Gabungkan beberapa PDF menjadi satu, ikut susunan anda.',
      title: 'Gabung PDF Percuma – Cantum Fail PDF Tanpa Internet | LocalDoc',
      h1: 'Gabung fail PDF',
      description: 'Gabungkan beberapa fail PDF menjadi satu dokumen dalam pelayar anda. Seret untuk susun semula, lihat gambar kecil halaman. Percuma, tanpa muat naik, tanpa pendaftaran, tanpa watermark.',
      keywords: ['gabung pdf', 'cantum pdf', 'gabungkan fail pdf', 'gabung pdf percuma'],
      intro: 'Gabungkan dua atau lebih PDF menjadi satu fail. Semuanya berlaku pada peranti anda, jadi dokumen sulit kekal peribadi.',
      steps: ['Tambah fail PDF anda (seret & lepas, pilih, atau tampal).', 'Seret gambar kecil atau guna anak panah untuk menetapkan susunan.', 'Klik “Gabung PDF” dan muat turun fail yang telah digabungkan.'],
      faq: [
        { q: 'Adakah PDF saya dimuat naik ke pelayan?', a: 'Tidak. Penggabungan berjalan dalam pelayar anda dengan WebAssembly dan JavaScript. Fail anda tidak pernah meninggalkan peranti anda dan alat ini boleh digunakan luar talian selepas lawatan pertama.' },
        { q: 'Adakah ada had bilangan fail atau halaman?', a: 'Tiada had halaman dan tiada had harian. Had praktikal ialah memori peranti anda: kami beri amaran bermula 50 MB (25 MB pada telefon) dan berhenti pada 100 MB (50 MB pada telefon).' },
        { q: 'Boleh saya gabung PDF yang dilindungi kata laluan?', a: 'Belum lagi. PDF yang disulitkan atau dihadkan akan dikesan dan ralat dipaparkan. Buang perlindungan dahulu, kemudian gabungkan.' },
        { q: 'Adakah penanda buku dan medan borang dikekalkan?', a: 'Halaman, teks, imej dan fon dikekalkan. Ciri peringkat dokumen seperti penanda buku (outline) dan sebahagian data borang interaktif mungkin tidak dibawa bersama.' },
      ],
    },
  },
};
