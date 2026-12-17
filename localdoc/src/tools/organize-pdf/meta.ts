import type { ToolMeta } from '../types';
import { STANDARD_LIMITS } from '../limits';

export const meta: ToolMeta = {
  id: 'organize',
  category: 'organize',
  icon: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M3 14h7v7H3z', 'M17.5 14v7M14 17.5h7'],
  limits: STANDARD_LIMITS,
  related: ['merge', 'split', 'compress'],
  content: {
    en: {
      slug: 'rotate-reorder-delete-pdf-pages',
      name: 'Organize PDF Pages',
      short: 'Rotate, reorder and delete pages visually.',
      title: 'Rotate, Reorder & Delete PDF Pages Online Free | LocalDoc',
      h1: 'Rotate, reorder and delete PDF pages',
      description: 'Visual page grid to rotate, rearrange and delete PDF pages in your browser. Free, private, no upload, no watermark, works offline.',
      keywords: ['rotate pdf', 'reorder pdf pages', 'delete pdf pages', 'rearrange pdf'],
      intro: 'See every page as a thumbnail. Rotate sideways scans, drag pages into a new order and remove the ones you do not need.',
      steps: ['Add a PDF to see all its pages.', 'Rotate, delete or drag pages (or use the arrow buttons).', 'Click “Save PDF” and download your edited file.'],
      faq: [
        { q: 'Does rotating change the quality?', a: 'No. Rotation only sets the page orientation; nothing is re-rendered or recompressed.' },
        { q: 'Can I undo a deletion?', a: 'Yes. Deleted pages stay in the grid (dimmed) until you save; click restore, or use Reset to undo all changes.' },
        { q: 'Is my file uploaded?', a: 'No. Previews and editing happen in your browser.' },
        { q: 'Does it work on touch screens?', a: 'Yes. Dragging works with a mouse; on phones use the arrow buttons to move pages.' },
      ],
    },
    ms: {
      slug: 'susun-halaman-pdf',
      name: 'Susun Halaman PDF',
      short: 'Putar, susun semula dan padam halaman secara visual.',
      title: 'Putar, Susun & Padam Halaman PDF Percuma | LocalDoc',
      h1: 'Putar, susun semula dan padam halaman PDF',
      description: 'Grid halaman visual untuk memutar, menyusun semula dan memadam halaman PDF dalam pelayar anda. Percuma, peribadi, tanpa muat naik, tanpa watermark, boleh guna luar talian.',
      keywords: ['putar pdf', 'susun halaman pdf', 'padam halaman pdf', 'susun semula pdf'],
      intro: 'Lihat setiap halaman sebagai gambar kecil. Putar imbasan yang senget, seret halaman ke susunan baharu dan buang yang tidak diperlukan.',
      steps: ['Tambah PDF untuk melihat semua halamannya.', 'Putar, padam atau seret halaman (atau guna butang anak panah).', 'Klik “Simpan PDF” dan muat turun fail yang telah disunting.'],
      faq: [
        { q: 'Adakah memutar mengubah kualiti?', a: 'Tidak. Putaran hanya menetapkan orientasi halaman; tiada apa-apa dirender semula atau dimampatkan semula.' },
        { q: 'Boleh saya batalkan pemadaman?', a: 'Boleh. Halaman yang dipadam kekal dalam grid (malap) sehingga anda simpan; klik pulihkan, atau guna Set semula untuk membatalkan semua perubahan.' },
        { q: 'Adakah fail saya dimuat naik?', a: 'Tidak. Pratonton dan penyuntingan berlaku dalam pelayar anda.' },
        { q: 'Adakah ia berfungsi pada skrin sentuh?', a: 'Ya. Seretan berfungsi dengan tetikus; pada telefon guna butang anak panah untuk mengalih halaman.' },
      ],
    },
  },
};
