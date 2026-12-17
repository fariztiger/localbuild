export interface Job<T> {
  promise: Promise<T>;
  cancel: () => void;
}

export type ProgressCb = (fraction: number) => void;

export function mapJob<A, B>(job: Job<A>, fn: (a: A) => B | Promise<B>): Job<B> {
  return { promise: job.promise.then(fn), cancel: job.cancel };
}

/** Job that runs on the main thread (used only where the DOM is required, e.g. pdf.js canvas rendering). */
export function localJob<T>(fn: (signal: AbortSignal) => Promise<T>): Job<T> {
  const ac = new AbortController();
  return { promise: fn(ac.signal), cancel: () => ac.abort() };
}
