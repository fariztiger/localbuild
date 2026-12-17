import { test, expect, type Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { unzipSync } from 'fflate';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const fx = (n: string) => resolve(process.cwd(), 'tests/fixtures', n);

async function download(page: Page, name: string | RegExp = 'Download') {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name, exact: typeof name === 'string' }).first().click()]);
  const path = await dl.path();
  return { path: path!, name: dl.suggestedFilename(), bytes: new Uint8Array(readFileSync(path!)) };
}
const done = (page: Page) => expect(page.getByText('Done!')).toBeVisible();

test.describe('Merge PDF', () => {
  test('merges two PDFs with previews, in the chosen order', async ({ page }) => {
    await page.goto('/en/merge-pdf/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Merge PDF files');
    await page.locator('input[type=file]').setInputFiles([fx('sample-3p.pdf'), fx('sample-5p.pdf')]);
    await expect(page.getByText('3 pages')).toBeVisible();
    await expect(page.getByText('5 pages')).toBeVisible();
    await expect(page.locator('ol img')).toHaveCount(2);
    // reorder: move first item later
    await page.getByRole('button', { name: 'Move later' }).first().click();
    await page.getByRole('button', { name: 'Merge PDFs' }).click();
    await done(page);
    const out = await download(page);
    expect(out.name).toBe('merged.pdf');
    expect((await PDFDocument.load(out.bytes)).getPageCount()).toBe(8);
  });
  test('shows a friendly error for a password-protected PDF', async ({ page }) => {
    await page.goto('/en/merge-pdf/');
    await page.locator('input[type=file]').setInputFiles([fx('sample-3p.pdf'), fx('encrypted-real.pdf')]);
    await expect(page.getByText(/password-protected or restricted/i).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Merge PDFs' })).toBeDisabled();
  });
  test('rejects non-PDF files', async ({ page }) => {
    await page.goto('/en/merge-pdf/');
    await page.locator('input[type=file]').setInputFiles([fx('photo.jpg')]);
    // the picker filters by accept; programmatic input bypasses it, so our own validation must catch it
    await expect(page.getByText(/not a supported file type/i)).toBeVisible();
  });
});

test('Split PDF: extract selected pages', async ({ page }) => {
  await page.goto('/en/split-pdf/');
  await page.locator('input[type=file]').setInputFiles(fx('sample-5p.pdf'));
  await page.getByText('Extract pages', { exact: true }).click();
  await page.getByRole('button', { name: /^Page 2/ }).or(page.locator('button[aria-pressed]').nth(1)).first().click();
  await page.locator('button[aria-pressed]').nth(3).click();
  await expect(page.getByText('2 selected')).toBeVisible();
  await page.getByRole('button', { name: 'Extract pages' }).click();
  await done(page);
  const out = await download(page);
  expect(out.name).toMatch(/_split\.pdf$/);
  expect((await PDFDocument.load(out.bytes)).getPageCount()).toBe(2);
});

test('Split PDF: ranges produce a ZIP', async ({ page }) => {
  await page.goto('/en/split-pdf/');
  await page.locator('input[type=file]').setInputFiles(fx('sample-5p.pdf'));
  await page.getByLabel('Page ranges').fill('1-2, 5');
  await page.getByRole('button', { name: 'Split PDF' }).click();
  await done(page);
  const out = await download(page);
  expect(out.name).toMatch(/\.zip$/);
  expect(Object.keys(unzipSync(out.bytes))).toHaveLength(2);
});

test('Compress PDF: shows before/after and a smaller file', async ({ page }) => {
  await page.goto('/en/compress-pdf/');
  await page.locator('input[type=file]').setInputFiles(fx('image-heavy.pdf'));
  await page.getByText('High', { exact: true }).click();
  await page.getByRole('button', { name: 'Compress PDF' }).click();
  await done(page);
  await expect(page.getByText('Before')).toBeVisible();
  await expect(page.getByText(/% smaller/)).toBeVisible();
  const out = await download(page);
  expect(out.bytes.length).toBeLessThan(statSync(fx('image-heavy.pdf')).size);
  expect((await PDFDocument.load(out.bytes)).getPageCount()).toBe(2);
});

test('Organize PDF: rotate, delete and reorder pages', async ({ page }) => {
  await page.goto('/en/rotate-reorder-delete-pdf-pages/');
  await page.locator('input[type=file]').setInputFiles(fx('sample-3p.pdf'));
  await expect(page.locator('ol img')).toHaveCount(3);
  await page.getByRole('button', { name: 'Rotate right' }).first().click();
  await page.getByRole('button', { name: 'Delete page' }).nth(1).click();
  await page.getByRole('button', { name: 'Move later' }).first().click();
  await expect(page.getByText('2 of 3 pages kept')).toBeVisible();
  await page.getByRole('button', { name: 'Save PDF' }).click();
  await done(page);
  const out = await download(page);
  const doc = await PDFDocument.load(out.bytes);
  expect(doc.getPageCount()).toBe(2);
  // order [p2(deleted), p1(rotated 90°), p3] → kept: p1 (90°), p3 (0°)
  expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([90, 0]);
});

test('JPG to PDF: two images → two A4 pages', async ({ page }) => {
  await page.goto('/en/jpg-to-pdf/');
  await page.locator('input[type=file]').setInputFiles([fx('photo.jpg'), fx('photo.png')]);
  await expect(page.locator('ol img')).toHaveCount(2);
  await page.getByRole('button', { name: 'Create PDF' }).click();
  await done(page);
  const out = await download(page);
  const doc = await PDFDocument.load(out.bytes);
  expect(doc.getPageCount()).toBe(2);
  expect(Math.round(doc.getPage(0).getWidth())).toBe(842); // landscape A4 (auto orientation)
});

test('PDF to JPG: multi-page ZIP', async ({ page }) => {
  await page.goto('/en/pdf-to-jpg/');
  await page.locator('input[type=file]').setInputFiles(fx('sample-3p.pdf'));
  await expect(page.getByText('3 pages').first()).toBeVisible();
  await page.getByText('Standard (72 DPI)').click();
  await page.getByRole('button', { name: 'Convert to images' }).click();
  await done(page);
  const out = await download(page);
  const files = unzipSync(out.bytes);
  expect(Object.keys(files)).toEqual(['sample-3p-1.jpg', 'sample-3p-2.jpg', 'sample-3p-3.jpg']);
  expect(files['sample-3p-1.jpg']![0]).toBe(0xff); // JPEG magic
});

test('PDF to JPG: unicode PDF renders to PNG', async ({ page }) => {
  await page.goto('/en/pdf-to-jpg/');
  await page.locator('input[type=file]').setInputFiles(fx('unicode.pdf'));
  await page.getByText('PNG (lossless)').click();
  await page.getByRole('button', { name: 'Convert to images' }).click();
  await done(page);
  const out = await download(page);
  expect(out.name).toBe('unicode.png');
  expect(out.bytes.slice(1, 4)).toEqual(new Uint8Array([0x50, 0x4e, 0x47]));
});

test.describe('i18n + SEO', () => {
  test('Bahasa Melayu page has localized slug, H1, hreflang and JSON-LD', async ({ page }) => {
    await page.goto('/ms/gabung-pdf/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gabung fail PDF');
    await expect(page.getByText('Fail anda tidak pernah meninggalkan peranti anda').first()).toBeVisible();
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', /\/en\/merge-pdf\/$/);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = ld.map((t) => JSON.parse(t)['@type']);
    expect(types).toEqual(expect.arrayContaining(['SoftwareApplication', 'FAQPage']));
  });
  test('homepage search and categories filter tools', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('[data-tool]:visible')).toHaveCount(6);
    await page.getByLabel('Search tools').fill('compress');
    await expect(page.locator('[data-tool]:visible')).toHaveCount(1);
    await page.getByLabel('Search tools').fill('');
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.locator('[data-tool]:visible')).toHaveCount(2);
  });
  test('dark mode toggle persists', async ({ page }) => {
    await page.goto('/en/');
    await page.getByRole('button', { name: 'Toggle dark mode' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});

test('works offline after the first visit (service worker)', async ({ page, context }) => {
  await page.goto('/en/merge-pdf/');
  // first online run warms runtime caches (pdf.js fonts etc.)
  await page.locator('input[type=file]').setInputFiles([fx('sample-3p.pdf'), fx('sample-5p.pdf')]);
  await expect(page.locator('ol img')).toHaveCount(2);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload(); // now controlled by the SW
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.goto('/en/merge-pdf/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Merge PDF files');
  await page.locator('input[type=file]').setInputFiles([fx('sample-3p.pdf'), fx('sample-5p.pdf')]);
  await expect(page.locator('ol img')).toHaveCount(2);
  await page.getByRole('button', { name: 'Merge PDFs' }).click();
  await done(page);
  const out = await download(page);
  expect((await PDFDocument.load(out.bytes)).getPageCount()).toBe(8);
});
