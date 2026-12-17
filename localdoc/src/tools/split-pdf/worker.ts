import * as Comlink from 'comlink';
import { splitPdf, type SplitOptions } from './logic';
import type { ProgressCb } from '../../core/job';

const api = {
  run(data: ArrayBuffer, options: SplitOptions, baseName: string, onProgress: ProgressCb) {
    return splitPdf(new Uint8Array(data), options, { onProgress, baseName });
  },
};
export type SplitWorkerApi = typeof api;
Comlink.expose(api);
