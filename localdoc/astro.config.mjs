import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import AstroPWA from '@vite-pwa/astro';

// SITE_URL is preferred; otherwise use Vercel's stable production hostname, then its
// deployment hostname. Keep a harmless local fallback for non-Vercel builds.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
const site = process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : 'https://localdoc.example');

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ms'],
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes('/support/') && !page.includes('/404') && new URL(page).pathname !== '/',
      i18n: { defaultLocale: 'en', locales: { en: 'en-US', ms: 'ms-MY' } },
    }),
    AstroPWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'LocalDoc – private PDF & image tools',
        short_name: 'LocalDoc',
        description: 'PDF and image tools that run entirely in your browser.',
        theme_color: '#4f46e5',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/en/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,txt,webmanifest,mjs}'],
        globIgnores: ['pdfjs/**', 'og/**'],
        navigateFallback: '/404.html',
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        runtimeCaching: [
          {
            // pdf.js CMaps + standard fonts: cached on first use, then offline.
            urlPattern: ({ url }) => url.pathname.startsWith('/pdfjs/'),
            handler: 'CacheFirst',
            options: { cacheName: 'pdfjs-assets', expiration: { maxEntries: 400 } },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  vite: {
    server: { allowedHosts: ['.e2b.app'] },
    plugins: [tailwindcss()],
    worker: { format: 'es' },
  },
});
