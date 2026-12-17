/** Typed errors that survive Comlink/worker boundaries (only name+message are preserved, so the code lives in `name`). */
export type ErrorCode =
  | 'corrupt'
  | 'encrypted'
  | 'oom'
  | 'unsupported'
  | 'cancelled'
  | 'too_large'
  | 'invalid_input'
  | 'unknown';

const PREFIX = 'ToolError:';

export class ToolError extends Error {
  readonly code: ErrorCode;
  constructor(code: ErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
    this.name = PREFIX + code;
  }
}

/** Convert anything thrown (pdf-lib, pdf.js, DOM, Comlink) into a ToolError. */
export function normalizeError(e: unknown): ToolError {
  if (e instanceof ToolError) return e;
  const err = e as { name?: string; message?: string } | null;
  const name = err?.name ?? '';
  const msg = String(err?.message ?? e ?? '');
  if (name.startsWith(PREFIX)) return new ToolError(name.slice(PREFIX.length) as ErrorCode, msg);
  if (name === 'AbortError') return new ToolError('cancelled', msg);
  if (name === 'PasswordException' || /encrypted|password/i.test(msg)) return new ToolError('encrypted', msg);
  if (
    (e instanceof RangeError && /allocation|memory|array length|buffer/i.test(msg)) ||
    /out of memory|allocation failed|quota/i.test(msg)
  )
    return new ToolError('oom', msg);
  if (/failed to parse|invalid pdf|no pdf header|invalidpdf|missing pdf|corrupt|unexpected|expected instance/i.test(msg) || name === 'InvalidPDFException')
    return new ToolError('corrupt', msg);
  return new ToolError('unknown', msg);
}

/** Prefix an error message with the offending file name (kept in message because details do not cross workers). */
export function withFile(e: unknown, fileName: string): ToolError {
  const n = normalizeError(e);
  return new ToolError(n.code, `${fileName}: ${n.message}`);
}

export function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new ToolError('cancelled');
}
