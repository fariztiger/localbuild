# Test results

Run date: 2026-12-17 · Node v20.20.2 · Chromium headless shell (Playwright 1.66) on Debian 12 · `npm run typecheck`: OK

## Unit tests (Vitest) — Tests  60 passed (60)
Files: Test Files  7 passed (7)

```
 ✓ src/tools/merge-pdf/logic.test.ts > mergePdfs > merges in order and keeps all pages
 ✓ src/tools/merge-pdf/logic.test.ts > mergePdfs > reports progress up to 1
 ✓ src/tools/merge-pdf/logic.test.ts > mergePdfs > needs at least two inputs
 ✓ src/tools/merge-pdf/logic.test.ts > mergePdfs > flags encrypted PDFs with the file name
 ✓ src/tools/merge-pdf/logic.test.ts > mergePdfs > rejects corrupt input (corrupt.pdf)
 ✓ src/tools/merge-pdf/logic.test.ts > mergePdfs > rejects corrupt input (not-a-pdf.pdf)
 ✓ src/tools/merge-pdf/logic.test.ts > mergePdfs > supports cancellation
 ✓ src/tools/merge-pdf/logic.test.ts > mergePdfs > preserves non-Latin text (Cyrillic/Greek/Vietnamese diacritics)
 ✓ src/tools/merge-pdf/logic.test.ts > mergePdfs > handles a ~50MB input without crashing
 ✓ src/tools/merge-pdf/logic.test.ts > real encrypted fixtures > AES-256 with user password → encrypted error
 ✓ src/tools/merge-pdf/logic.test.ts > real encrypted fixtures > owner-password-only (restricted) PDFs are also reported as encrypted (pdf-lib cannot decrypt)
 ✓ src/tools/compress-pdf/logic.test.ts > compressPdf (image recompression) > shrinks an image-heavy PDF and keeps it valid; stronger preset ⇒ smaller
 ✓ src/tools/compress-pdf/logic.test.ts > compressPdf (image recompression) > never returns a bigger file: text-only PDFs keep the original if not smaller
 ✓ src/tools/compress-pdf/logic.test.ts > compressPdf (image recompression) > downscales to preset max dimension
 ✓ src/tools/compress-pdf/logic.test.ts > compressPdf (image recompression) > survives a codec that throws or declines
 ✓ src/tools/compress-pdf/logic.test.ts > compressPdf (image recompression) > errors on encrypted / corrupt
 ✓ src/tools/compress-pdf/logic.test.ts > compressPdf (image recompression) > supports cancellation
 ✓ src/tools/compress-pdf/logic.test.ts > pngUnpredict > reverses Sub/Up/Average/Paeth filters
 ✓ src/tools/compress-pdf/logic.test.ts > pngUnpredict > rejects malformed data
 ✓ src/tools/compress-pdf/logic.test.ts > pngUnpredict > is used for predicted Flate images (round trip sanity)
 ✓ src/tools/split-pdf/logic.test.ts > parsePageRanges > parses lists, ranges and open ends
 ✓ src/tools/split-pdf/logic.test.ts > parsePageRanges > rejects ""
 ✓ src/tools/split-pdf/logic.test.ts > parsePageRanges > rejects "abc"
 ✓ src/tools/split-pdf/logic.test.ts > parsePageRanges > rejects "0"
 ✓ src/tools/split-pdf/logic.test.ts > parsePageRanges > rejects "6"
 ✓ src/tools/split-pdf/logic.test.ts > parsePageRanges > rejects "3-2"
 ✓ src/tools/split-pdf/logic.test.ts > parsePageRanges > rejects "1-9"
 ✓ src/tools/split-pdf/logic.test.ts > parsePageRanges > rejects "-"
 ✓ src/tools/split-pdf/logic.test.ts > planSplit > every N
 ✓ src/tools/split-pdf/logic.test.ts > planSplit > rejects bad N
 ✓ src/tools/split-pdf/logic.test.ts > planSplit > extract dedupes and sorts
 ✓ src/tools/split-pdf/logic.test.ts > planSplit > extract rejects out of range / empty
 ✓ src/tools/split-pdf/logic.test.ts > splitPdf > extract → single PDF with the chosen pages
 ✓ src/tools/split-pdf/logic.test.ts > splitPdf > ranges → zip with one PDF per range
 ✓ src/tools/split-pdf/logic.test.ts > splitPdf > ranges with mergeIntoOne → single PDF
 ✓ src/tools/split-pdf/logic.test.ts > splitPdf > every 2 → 3 files
 ✓ src/tools/split-pdf/logic.test.ts > splitPdf > errors: encrypted, corrupt, bad range
 ✓ src/tools/organize-pdf/logic.test.ts > organizePdf > reorders, deletes and rotates
 ✓ src/tools/organize-pdf/logic.test.ts > organizePdf > accumulates rotation on already rotated pages
 ✓ src/tools/organize-pdf/logic.test.ts > organizePdf > rejects empty result and bad indexes
 ✓ src/tools/organize-pdf/logic.test.ts > organizePdf > keeps page count when only rotating
 ✓ src/tools/organize-pdf/logic.test.ts > organizePdf > handles encrypted/corrupt input
 ✓ src/tools/jpg-to-pdf/logic.test.ts > helpers > detects kinds
 ✓ src/tools/jpg-to-pdf/logic.test.ts > helpers > reads EXIF orientation
 ✓ src/tools/jpg-to-pdf/logic.test.ts > helpers > fitInside preserves aspect ratio
 ✓ src/tools/jpg-to-pdf/logic.test.ts > imagesToPdf > A4 auto orientation: landscape image → landscape page
 ✓ src/tools/jpg-to-pdf/logic.test.ts > imagesToPdf > forced portrait
 ✓ src/tools/jpg-to-pdf/logic.test.ts > imagesToPdf > fit = image size + margins
 ✓ src/tools/jpg-to-pdf/logic.test.ts > imagesToPdf > EXIF-rotated JPEG uses its displayed (swapped) dimensions
 ✓ src/tools/jpg-to-pdf/logic.test.ts > imagesToPdf > rejects unsupported data with the file name
 ✓ src/tools/jpg-to-pdf/logic.test.ts > imagesToPdf > rejects empty list
 ✓ src/tools/pdf-to-jpg/logic.test.ts > pdfToImages > single page → raw image blob
 ✓ src/tools/pdf-to-jpg/logic.test.ts > pdfToImages > multi page → zip with padded names
 ✓ src/tools/pdf-to-jpg/logic.test.ts > pdfToImages > validates pages + supports cancel + progress
 ✓ src/core/core.test.ts > errors > survives a Comlink-style round trip (only name+message kept)
 ✓ src/core/core.test.ts > errors > maps common failures
 ✓ src/core/core.test.ts > limits > uses stricter limits on mobile
 ✓ src/core/core.test.ts > format helpers > formats
 ✓ src/core/core.test.ts > i18n > EN and BM have identical keys
 ✓ src/core/core.test.ts > i18n > BM has no empty strings and keeps placeholders
```

## E2E (Playwright, against production build) — 18 passed (20.6s)

```
  ✓   1 [desktop-chromium] › e2e/phase1.spec.ts:17:3 › Merge PDF › merges two PDFs with previews, in the chosen order
  ✓   2 [desktop-chromium] › e2e/phase1.spec.ts:32:3 › Merge PDF › shows a friendly error for a password-protected PDF
  ✓   3 [desktop-chromium] › e2e/phase1.spec.ts:38:3 › Merge PDF › rejects non-PDF files
  ✓   4 [desktop-chromium] › e2e/phase1.spec.ts:46:1 › Split PDF: extract selected pages
  ✓   5 [desktop-chromium] › e2e/phase1.spec.ts:60:1 › Split PDF: ranges produce a ZIP
  ✓   6 [desktop-chromium] › e2e/phase1.spec.ts:71:1 › Compress PDF: shows before/after and a smaller file
  ✓   7 [desktop-chromium] › e2e/phase1.spec.ts:84:1 › Organize PDF: rotate, delete and reorder pages
  ✓   8 [desktop-chromium] › e2e/phase1.spec.ts:101:1 › JPG to PDF: two images → two A4 pages
  ✓   9 [desktop-chromium] › e2e/phase1.spec.ts:113:1 › PDF to JPG: multi-page ZIP
  ✓  10 [desktop-chromium] › e2e/phase1.spec.ts:126:1 › PDF to JPG: unicode PDF renders to PNG
  ✓  11 [desktop-chromium] › e2e/phase1.spec.ts:138:3 › i18n + SEO › Bahasa Melayu page has localized slug, H1, hreflang and JSON-LD
  ✓  12 [desktop-chromium] › e2e/phase1.spec.ts:147:3 › i18n + SEO › homepage search and categories filter tools
  ✓  13 [desktop-chromium] › e2e/phase1.spec.ts:156:3 › i18n + SEO › dark mode toggle persists
  ✓  14 [desktop-chromium] › e2e/phase1.spec.ts:165:1 › works offline after the first visit (service worker)
  ✓  15 [mobile-chromium] › e2e/phase1.spec.ts:17:3 › Merge PDF › merges two PDFs with previews, in the chosen order
  ✓  16 [mobile-chromium] › e2e/phase1.spec.ts:32:3 › Merge PDF › shows a friendly error for a password-protected PDF
  ✓  17 [mobile-chromium] › e2e/phase1.spec.ts:38:3 › Merge PDF › rejects non-PDF files
  ✓  18 [mobile-chromium] › e2e/phase1.spec.ts:101:1 › JPG to PDF: two images → two A4 pages
```

## Compression benchmark (Node/sharp codec, synthetic noisy photo fixture, 2.5 MB PDF with 1 JPEG + 1 PNG)
| preset | result | reduction |
|---|---|---|
| low | 492 KB | 80% |
| medium | 276 KB | 89% |
| high | 153 KB | 94% |

Caveat: synthetic images; browser canvas encoder gives different sizes; real PDFs (text-heavy, JBIG2 scans) will shrink far less. Treat as a smoke benchmark, not marketing numbers.

## Not verified
- Lighthouse scores (config provided in lighthouserc.json; not run here)
- Real iOS Safari / Android devices; WebKit & Firefox
- Real 50 MB scanned PDFs through compress/PDF→JPG
