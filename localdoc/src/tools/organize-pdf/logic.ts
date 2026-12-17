import { PDFDocument, degrees } from 'pdf-lib';
import { ToolError, throwIfAborted } from '../../core/errors';
import { toBlob } from '../../core/format';
import { loadPdfLib, PDF_MIME } from '../../core/pdf';
import type { ProgressCb } from '../../core/job';

export interface PageOp {
  /** 0-based index in the source document */
  index: number;
  /** extra clockwise rotation in degrees (multiple of 90) */
  rotate: number;
}

/** Output pages are exactly `ops`, in order: reorder = order of ops, delete = omit, rotate = op.rotate. */
export async function organizePdf(
  data: Uint8Array,
  ops: PageOp[],
  hooks: { onProgress?: ProgressCb; signal?: AbortSignal } = {},
): Promise<Blob> {
  if (ops.length === 0) throw new ToolError('invalid_input', 'The result must contain at least one page');
  const src = await loadPdfLib(data);
  const count = src.getPageCount();
  if (ops.some((o) => !Number.isInteger(o.index) || o.index < 0 || o.index >= count || o.rotate % 90 !== 0))
    throw new ToolError('invalid_input', 'Invalid page operation');
  const out = await PDFDocument.create();
  const CHUNK = 50;
  for (let i = 0; i < ops.length; i += CHUNK) {
    throwIfAborted(hooks.signal);
    const slice = ops.slice(i, i + CHUNK);
    const pages = await out.copyPages(src, slice.map((o) => o.index));
    pages.forEach((page, k) => {
      const delta = slice[k]!.rotate;
      if (delta % 360 !== 0) page.setRotation(degrees((((page.getRotation().angle + delta) % 360) + 360) % 360));
      out.addPage(page);
    });
    hooks.onProgress?.(Math.min(0.95, (i + slice.length) / ops.length));
    await new Promise((r) => setTimeout(r, 0));
  }
  const bytes = await out.save({ useObjectStreams: true });
  hooks.onProgress?.(1);
  return toBlob(bytes, PDF_MIME);
}
