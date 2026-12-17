/**
 * Browser-only pdf.js helpers (rendering + thumbnails). pdf.js itself is lazy-loaded
 * the first time a PDF is opened, so tool pages stay small until a file is dropped.
 * We use the "legacy" build for wider Safari/iOS compatibility.
 */
import type { PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { ToolError, normalizeError } from './errors';

type Pdfjs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
export type { PDFDocumentProxy };

let pdfjsPromise: Promise<Pdfjs> | null = null;
export function getPdfjs(): Promise<Pdfjs> {
  pdfjsPromise ??= (async () => {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const worker = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    return pdfjs;
  })();
  return pdfjsPromise;
}

const BASE = import.meta.env.BASE_URL;

export async function openPdf(data: Uint8Array): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfjs();
  try {
    // pdf.js transfers the buffer to its worker, so hand it a copy.
    return await pdfjs.getDocument({
      data: data.slice(),
      cMapUrl: `${BASE}pdfjs/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `${BASE}pdfjs/standard_fonts/`,
      isEvalSupported: false,
    }).promise;
  } catch (e) {
    const n = normalizeError(e);
    throw n.code === 'unknown' ? new ToolError('corrupt', n.message) : n;
  }
}

/** iOS Safari caps canvases at ~16.7M pixels; stay below it everywhere. */
export const MAX_CANVAS_PIXELS = 16_000_000;

let chain: Promise<unknown> = Promise.resolve();
/** Serialize heavy render work (1 at a time) to keep memory flat on phones. */
export function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => undefined);
  return run;
}

export function releaseCanvas(c: HTMLCanvasElement): void {
  c.width = 0;
  c.height = 0;
}

export async function renderPageToCanvas(doc: PDFDocumentProxy, pageNumber: number, scale: number): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(pageNumber);
  try {
    const base = page.getViewport({ scale: 1 });
    const s = Math.min(scale, Math.sqrt(MAX_CANVAS_PIXELS / (base.width * base.height)));
    const viewport = page.getViewport({ scale: s });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new ToolError('unsupported', 'Canvas 2D not available');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    return canvas;
  } finally {
    page.cleanup();
  }
}

function canvasToBlob(c: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new ToolError('oom', 'Could not encode image'))), type, quality),
  );
}

export interface Thumb {
  url: string;
  width: number;
  height: number;
}

export function renderThumbnail(doc: PDFDocumentProxy, pageNumber: number, width = 220): Promise<Thumb> {
  return enqueue(async () => {
    const page = await doc.getPage(pageNumber);
    const base = page.getViewport({ scale: 1 });
    page.cleanup();
    const canvas = await renderPageToCanvas(doc, pageNumber, (width * 2) / base.width);
    const blob = await canvasToBlob(canvas, 'image/jpeg', 0.7);
    const out = { url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height };
    releaseCanvas(canvas);
    return out;
  });
}

export async function renderPageToBytes(
  doc: PDFDocumentProxy,
  pageNumber: number,
  o: { scale: number; format: 'png' | 'jpeg'; quality: number },
): Promise<Uint8Array> {
  const canvas = await renderPageToCanvas(doc, pageNumber, o.scale);
  try {
    const blob = await canvasToBlob(canvas, o.format === 'png' ? 'image/png' : 'image/jpeg', o.quality);
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    releaseCanvas(canvas);
  }
}

export interface PdfPreview {
  numPages: number;
  thumb: Thumb;
}

/** Opens a PDF just long enough to read its page count and render page 1; then frees pdf.js memory. */
export async function getPdfPreview(file: File, width = 240): Promise<PdfPreview> {
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await openPdf(data);
  try {
    const thumb = await renderThumbnail(doc, 1, width);
    return { numPages: doc.numPages, thumb };
  } finally {
    void doc.destroy();
  }
}
