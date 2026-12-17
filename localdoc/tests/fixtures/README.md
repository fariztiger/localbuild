# Test fixtures

Regenerate most with `npm run fixtures`. Two are produced with Python `pypdf` (real encryption):

| File | What it is |
|---|---|
| sample-3p.pdf / sample-5p.pdf | Text PDFs (Helvetica) |
| unicode.pdf | Cyrillic, Greek, Vietnamese diacritics, embedded Noto Sans (OFL) subsets. **No CJK/Arabic fixture yet** |
| encrypted-real.pdf | AES-256, user password `secret` (made with pypdf) |
| restricted-empty-password.pdf | RC4-128, owner password only (opens in viewers without a password) |
| encrypted-marker.pdf | Structural `/Encrypt` trailer only (pdf-lib can't encrypt) |
| corrupt.pdf / not-a-pdf.pdf | Truncated+garbled PDF / plain text |
| photo.jpg / photo.png / photo-exif6.jpg | 1000×750 noisy images; last has EXIF orientation 6 |
| image-heavy.pdf | One DCT (JPEG) and one Flate (PNG) image + text |

The ~50 MB "huge" input is generated inside the merge unit test, not committed.
