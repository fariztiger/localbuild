import { PDFDocument, EncryptedPDFError } from 'pdf-lib';
import { ToolError, normalizeError } from './errors';

/** Load a PDF with pdf-lib, mapping failures to typed errors. */
export async function loadPdfLib(data: Uint8Array | ArrayBuffer): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(data, { updateMetadata: false });
  } catch (e) {
    if (e instanceof EncryptedPDFError) throw new ToolError('encrypted', e.message);
    const n = normalizeError(e);
    // Anything pdf-lib cannot parse is, for the user, a corrupt/unsupported PDF.
    throw n.code === 'unknown' ? new ToolError('corrupt', n.message) : n;
  }
}

export const PDF_MIME = 'application/pdf';
