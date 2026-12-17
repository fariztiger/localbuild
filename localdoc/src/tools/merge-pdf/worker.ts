import * as Comlink from 'comlink';
import { mergePdfs, type MergeInput } from './logic';
import type { ProgressCb } from '../../core/job';

const api = {
  run(inputs: MergeInput[], onProgress: ProgressCb) {
    return mergePdfs(inputs, { onProgress });
  },
};
export type MergeWorkerApi = typeof api;
Comlink.expose(api);
