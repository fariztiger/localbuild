import { PDFDocument } from 'pdf-lib';
import { ToolError, throwIfAborted } from '../../core/errors';
import { toBlob } from '../../core/format';
import { loadPdfLib, PDF_MIME } from '../../core/pdf';
import { labelForPages, parsePageRanges } from '../../core/ranges';
import { zipFiles } from '../../core/zip';
import type { ProgressCb } from '../../core/job';

export type SplitOptions =
  | { mode: 'ranges'; ranges: string; mergeIntoOne?: boolean }
  | { mode: 'extract'; pages: number[] } // 1-based
  | { mode: 'every'; n: number };

export interface SplitResult {
  blob: Blob; // application/pdf when 1 output, application/zip otherwise
  fileCount: number;
}

export function planSplit(options: SplitOptions, pageCount: number): number[][] {
  switch (options.mode) {
    case 'ranges': {
      const groups = parsePageRanges(options.ranges, pageCount);
      return options.mergeIntoOne ? [groups.flat()] : groups;
    }
    case 'extract': {
      const pages = [...new Set(options.pages)].sort((a, b) => a - b);
      if (pages.length === 0) throw new ToolError('invalid_input', 'No pages selected');
      if (pages.some((p) => p < 1 || p > pageCount)) throw new ToolError('invalid_input', `Pages must be within 1–${pageCount}`);
      return [pages];
    }
    case 'every': {
      const n = Math.floor(options.n);
      if (!Number.isFinite(n) || n < 1) throw new ToolError('invalid_input', 'N must be at least 1');
      const groups: number[][] = [];
      for (let start = 1; start <= pageCount; start += n) {
        groups.push(Array.from({ length: Math.min(n, pageCount - start + 1) }, (_, i) => start + i));
      }
      return groups;
    }
  }
}

export async function splitPdf(
  data: Uint8Array,
  options: SplitOptions,
  hooks: { onProgress?: ProgressCb; signal?: AbortSignal; baseName?: string } = {},
): Promise<SplitResult> {
  const { onProgress, signal, baseName = 'document' } = hooks;
  const src = await loadPdfLib(data);
  const groups = planSplit(options, src.getPageCount());
  const outputs: { name: string; data: Uint8Array }[] = [];
  for (let g = 0; g < groups.length; g++) {
    throwIfAborted(signal);
    const pages = groups[g]!;
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, pages.map((p) => p - 1));
    copied.forEach((p) => out.addPage(p));
    outputs.push({ name: `${baseName}_${String(g + 1).padStart(2, '0')}_${labelForPages(pages)}.pdf`, data: await out.save({ useObjectStreams: true }) });
    onProgress?.(((g + 1) / groups.length) * 0.95);
    await new Promise((r) => setTimeout(r, 0));
  }
  onProgress?.(1);
  if (outputs.length === 1) return { blob: toBlob(outputs[0]!.data, PDF_MIME), fileCount: 1 };
  return { blob: zipFiles(outputs), fileCount: outputs.length };
}
