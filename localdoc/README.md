# LocalDoc — private PDF & image tools (100% client-side)

Static site (Astro + React islands) where every tool runs in the browser with Web Workers.
No backend, no uploads, no accounts. Hosting: any static host (Vercel / Cloudflare Pages / Netlify / GitHub Pages).

**Status: Phase 1 complete** — Merge, Split, Compress, Organize (rotate/reorder/delete), JPG→PDF, PDF→JPG, in English + Bahasa Melayu, installable/offline PWA.
See `TEST-RESULTS.md`, `LICENSES.md`, and "Known limitations" below.

## Quick start

```bash
# Node >= 20.3 (CI uses 22)
npm install            # or: npm ci
npm run dev            # http://localhost:4321  (service worker is disabled in dev)
npm test               # Vitest unit tests (pure logic, fixtures in tests/fixtures)
npm run build          # -> dist/  (upload this folder as-is)
npm run preview        # serve dist/ locally on :4321
npx playwright install chromium && npm run test:e2e   # E2E against the production build (run build first)
```

`npm run build` automatically runs `prebuild`: copies pdf.js CMaps/standard fonts to `public/pdfjs/` and generates PWA icons + the default OG image (via `sharp`).

Environment variables (see `.env.example`): `SITE_URL` (canonical/sitemap/OG — **set this to your real domain**), `PUBLIC_ANALYTICS_DOMAIN` (+ `PUBLIC_ANALYTICS_SRC`) for Plausible-compatible analytics (off by default), `PUBLIC_ADS_ENABLED` (reserves fixed-size ad boxes only), `PUBLIC_PRO_ENABLED` (shows the Support link; the page itself is a noindex placeholder).

## Architecture

```
src/
  core/            framework-free helpers: errors, limits, worker-client (Comlink + cancel),
                   pdf-render (lazy pdf.js), ranges, exif, zip, format
  components/tool/ ToolShell (dropzone/paste, size warnings, progress+cancel, errors, result card),
                   PdfThumb, usePdfDoc, useToolRunner, useReorder, ui primitives
  tools/<tool>/    logic.ts (PURE: bytes+options -> Blob), worker.ts (Comlink wrapper),
                   Page.tsx (React island using ToolShell), meta.ts (slugs/SEO/FAQ EN+BM), logic.test.ts
  tools/registry.ts  single source of truth -> homepage grid, routes, sitemap, JSON-LD, related links
  i18n/            en.ts + ms.ts (typed: BM must have exactly the same keys; a test enforces it)
  pages/           Astro routes: /[lang]/ , /[lang]/[slug]/ , support (noindex placeholder), 404, robots.txt
tests/             fixtures + helpers (sharp-based codec for compression tests)
e2e/               Playwright specs
```

Key design rules
* **Pure logic**: `logic.ts` never touches the DOM/worker. Image codecs and page renderers are injected, so everything is unit-tested in Node.
* **Workers**: one fresh worker per job; buffers are transferred, not copied; progress via a Comlink proxy; **Cancel = `worker.terminate()`** (frees all memory immediately). A crashing worker (OOM) surfaces as a friendly error.
* **Lazy loading**: the homepage ships no framework JS. A tool page loads only its island; pdf.js loads when the first PDF is opened; each worker bundle loads when you press the action button.
* **Limits**: per tool in `meta.ts` (`ToolLimits`). Defaults warn at 50 MB / block at 100 MB on desktop, 25 / 50 MB on phones. Rasterizing tools use 20 / 40 MB on phones.
* **Privacy**: no network calls with file data exist in the code; analytics (if enabled) are Plausible-style page views only.

## Adding a new tool
1. `src/tools/<new-tool>/logic.ts` — pure function(s) + `logic.test.ts`.
2. `worker.ts` — `Comlink.expose({ run(...) { return yourLogic(...) } })`.
3. `Page.tsx` — copy the closest existing Page; use `<ToolShell>` + `useToolRunner` + `runInWorker(() => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }), …)`.
4. `meta.ts` — EN + BM `ToolContent` (localized slug, title, H1, description, keywords, steps, FAQ).
5. Register in `src/tools/registry.ts`, add the id to `ToolId` in `tools/types.ts`, and add one conditional line for the island in `src/pages/[lang]/[slug].astro`.
6. Add UI strings to **both** `i18n/en.ts` and `i18n/ms.ts`; add an E2E test.

## Deploy
* **Vercel**: set the project root directory to `localdoc` when deploying this repository; use the Astro preset, build command `npm run build`, and output directory `dist`. No secrets or backend environment variables are required. `SITE_URL` is optional; on Vercel the build uses its production hostname for canonical URLs and the sitemap.
* **Cloudflare Pages**: build command `npm run build`, output `dist`, env `SITE_URL=https://your-domain`. `public/_headers` is picked up automatically (long cache for hashed assets). Or use `.github/workflows/deploy.yml` (needs `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` secrets and `CF_PAGES_PROJECT`, `SITE_URL` variables).
* Netlify/GitHub Pages: publish `dist/` (copy `_headers` rules to the host's format if wanted). Serve over HTTPS (needed for the service worker).

## Decisions & deviations from the plan (please review)
* **Astro 5 / Vitest 3 / pdfjs-dist 4.10** instead of the very latest majors: the build sandbox had Node 20 and Astro 7/pdf.js 5 need Node 22+. Easy to bump on your machine.
* **Own tiny i18n** (typed dictionaries + Astro routing) instead of i18next: we only need strings + `{placeholders}`; saves ~15 KB and gives compile-time key parity. Swap in i18next if you later need plurals/ICU.
* **No Zustand**: plain React state was enough so far.
* **PDF→JPG renders on the main thread** (pdf.js needs a canvas; OffscreenCanvas-in-worker is fragile on Safari). It is strictly page-by-page, yields between pages, and supports Cancel between pages. Thumbnails also render on the main thread through a 1-at-a-time queue.
* **Compression = image-stream recompression** (option "e" in the plan), no AGPL code. See limitations.
* OG image is one default branded image (per-tool images not generated yet).

## Known limitations (honest list)
* **Encrypted / owner-restricted PDFs are rejected** by every tool (pdf-lib cannot decrypt). Even PDFs that open in viewers without a password but carry an owner password are reported as protected. Fix path: Phase 2 "unlock" with a qpdf-WASM port (license to verify).
* **Compression** only touches embedded JPEG and plain 8-bit RGB/Gray Flate images. JBIG2/CCITT (typical black-and-white scans), CMYK, indexed, masked and `/Decode` images are left untouched. Text-only PDFs barely shrink; if the result isn't smaller we return your original. Downscaling uses pixel limits per preset (3000 / 2000 / 1400 px longest side), not true DPI. No "rasterize whole page" fallback yet.
* **Merge** drops document-level extras (bookmarks/outlines, some form data). Split/organize copy pages but not outlines either.
* **JPG→PDF**: JPG/PNG native, WebP via canvas conversion; HEIC unsupported; EXIF mirrored orientations (2,4,5,7) are treated as unmirrored. Rotation math is unit-tested for page size only, not pixel-compared.
* **PDF→JPG**: canvas limit ≈16 MP, so huge pages are scaled down; memory-heavy for many pages at 300 DPI (warning shown at >30 pages).
* pdf.js ships two copies of its worker in the build (~1 MB each) — harmless but inflates the precache (≈4.8 MB total). Could be trimmed.
* **Real-device iOS/Android memory testing has not been done** (only Chromium desktop + Pixel-5 emulation). Mobile limits are conservative guesses.
* Lighthouse CI is configured but could not be run in the build sandbox; run it in CI/locally and tell me the scores.
* Playwright E2E ran on Chromium only (no WebKit/Firefox).
* The "50 MB" robustness test is a synthetic PDF with a 50 MB stream (merge), not a real 50 MB scan; compression/rasterizing of real 50 MB files is untested.
* Phase 2/3 tools are not implemented.
