import { PDFDocument } from 'pdf-lib';
import { ToolError, throwIfAborted, withFile } from '../../core/errors';
import { toBlob } from '../../core/format';
import { loadPdfLib, PDF_MIME } from '../../core/pdf';
import type { ProgressCb } from '../../core/job';

export interface MergeInput {
  name: string;
  data: Uint8Array;
}

/** Merge PDFs in the given order. Pure: bytes in, Blob out. */
export async function mergePdfs(inputs: MergeInput[], hooks: { onProgress?: ProgressCb; signal?: AbortSignal } = {}): Promise<Blob> {
  const { onProgress, signal } = hooks;
  if (inputs.length < 2) throw new ToolError('invalid_input', 'At least two PDFs are required');
  const out = await PDFDocument.create();
  for (let i = 0; i < inputs.length; i++) {
    throwIfAborted(signal);
    const input = inputs[i]!;
    try {
      const src = await loadPdfLib(input.data);
      const pages = await out.copyPages(src, src.getPageIndices());
      for (const p of pages) out.addPage(p);
    } catch (e) {
      throw withFile(e, input.name);
    }
    onProgress?.(((i + 1) / inputs.length) * 0.9);
    // Let the event loop breathe so cancel/progress messages are delivered.
    await new Promise((r) => setTimeout(r, 0));
  }
  throwIfAborted(signal);
  const bytes = await out.save({ useObjectStreams: true });
  onProgress?.(1);
  return toBlob(bytes, PDF_MIME);
}
