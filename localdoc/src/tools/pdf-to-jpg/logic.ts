import { ToolError, throwIfAborted } from '../../core/errors';
import { toBlob } from '../../core/format';
import { zipFiles, type ZipEntry } from '../../core/zip';
import type { ProgressCb } from '../../core/job';

/** Abstraction over pdf.js so the packaging logic is unit-testable without a DOM. */
export interface PageRenderer {
  numPages: number;
  render(pageNumber: number, o: { scale: number; format: 'png' | 'jpeg'; quality: number }): Promise<Uint8Array>;
}

export interface PdfToImagesOptions {
  format: 'png' | 'jpeg';
  /** render scale; 1 = 72 DPI, 2 ≈ 144 DPI */
  scale: number;
  /** 0–1, JPEG only */
  quality: number;
  /** 1-based page numbers to convert */
  pages: number[];
  baseName?: string;
}

export interface PdfToImagesResult {
  blob: Blob; // image/* when 1 page, application/zip otherwise
  fileCount: number;
  extension: 'png' | 'jpg' | 'zip';
}

export async function pdfToImages(
  renderer: PageRenderer,
  options: PdfToImagesOptions,
  hooks: { onProgress?: ProgressCb; signal?: AbortSignal } = {},
): Promise<PdfToImagesResult> {
  const { pages, format, scale, quality, baseName = 'page' } = options;
  if (pages.length === 0) throw new ToolError('invalid_input', 'No pages selected');
  if (pages.some((p) => p < 1 || p > renderer.numPages)) throw new ToolError('invalid_input', 'Page out of range');
  const ext = format === 'png' ? 'png' : 'jpg';
  const pad = String(renderer.numPages).length;
  const entries: ZipEntry[] = [];
  for (let i = 0; i < pages.length; i++) {
    throwIfAborted(hooks.signal);
    const p = pages[i]!;
    const data = await renderer.render(p, { scale, format, quality });
    entries.push({ name: `${baseName}-${String(p).padStart(pad, '0')}.${ext}`, data });
    hooks.onProgress?.(((i + 1) / pages.length) * 0.95);
    await new Promise((r) => setTimeout(r, 0)); // yield to keep UI responsive
  }
  hooks.onProgress?.(1);
  if (entries.length === 1) return { blob: toBlob(entries[0]!.data, format === 'png' ? 'image/png' : 'image/jpeg'), fileCount: 1, extension: ext };
  return { blob: zipFiles(entries), fileCount: entries.length, extension: 'zip' };
}
