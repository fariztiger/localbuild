import * as Comlink from 'comlink';
import { ToolError, normalizeError } from './errors';
import type { Job, ProgressCb } from './job';

/**
 * Run work in a fresh dedicated Web Worker.
 *  - `call` receives the Comlink remote and a proxied progress callback.
 *  - `cancel()` terminates the worker immediately (hard cancel, frees all worker memory).
 *  - Worker crashes (e.g. out-of-memory) reject with a ToolError.
 * Pass big buffers with `Comlink.transfer(buf, [buf])` to avoid copies.
 */
export function runInWorker<Api, T>(
  create: () => Worker,
  call: (api: Comlink.Remote<Api>, progress: ProgressCb & Comlink.ProxyMarked) => Promise<T>,
  onProgress?: ProgressCb,
): Job<T> {
  let worker: Worker;
  try {
    worker = create();
  } catch (e) {
    return { promise: Promise.reject(new ToolError('unsupported', String(e))), cancel: () => {} };
  }
  const api = Comlink.wrap<Api>(worker);
  let settled = false;
  let rejectOuter: (e: unknown) => void = () => {};
  const finish = () => {
    settled = true;
    worker.terminate();
  };
  const promise = new Promise<T>((resolve, reject) => {
    rejectOuter = reject;
    worker.addEventListener('error', (ev) => {
      if (settled) return;
      finish();
      reject(new ToolError('oom', ev.message || 'Worker crashed'));
    });
    const progress = Comlink.proxy((p: number) => onProgress?.(Math.max(0, Math.min(1, p)))) as ProgressCb & Comlink.ProxyMarked;
    call(api, progress).then(
      (v) => {
        finish();
        resolve(v);
      },
      (e) => {
        finish();
        reject(normalizeError(e));
      },
    );
  });
  return {
    promise,
    cancel: () => {
      if (settled) return;
      finish();
      rejectOuter(new ToolError('cancelled'));
    },
  };
}
