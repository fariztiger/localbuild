import { useEffect, useState } from 'react';
import { normalizeError, type ToolError } from '../../core/errors';
import { openPdf, type PDFDocumentProxy } from '../../core/pdf-render';

export type PdfDocState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; doc: PDFDocumentProxy; numPages: number }
  | { status: 'error'; error: ToolError };

/** Opens a PDF with pdf.js for previews and destroys it on change/unmount. */
export function usePdfDoc(file: File | null): PdfDocState {
  const [state, setState] = useState<PdfDocState>({ status: 'idle' });
  useEffect(() => {
    if (!file) {
      setState({ status: 'idle' });
      return;
    }
    let cancelled = false;
    let doc: PDFDocumentProxy | undefined;
    setState({ status: 'loading' });
    (async () => {
      try {
        doc = await openPdf(new Uint8Array(await file.arrayBuffer()));
        if (cancelled) {
          void doc.destroy();
          return;
        }
        setState({ status: 'ready', doc, numPages: doc.numPages });
      } catch (e) {
        if (!cancelled) setState({ status: 'error', error: normalizeError(e) });
      }
    })();
    return () => {
      cancelled = true;
      void doc?.destroy();
    };
  }, [file]);
  return state;
}
