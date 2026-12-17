import * as Comlink from 'comlink';
import { imagesToPdf, type ImageInput, type ImagesToPdfOptions } from './logic';
import type { ProgressCb } from '../../core/job';

const api = {
  run(images: ImageInput[], options: ImagesToPdfOptions, onProgress: ProgressCb) {
    return imagesToPdf(images, options, { onProgress });
  },
};
export type ImagesToPdfWorkerApi = typeof api;
Comlink.expose(api);
