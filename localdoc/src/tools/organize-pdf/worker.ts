import * as Comlink from 'comlink';
import { organizePdf, type PageOp } from './logic';
import type { ProgressCb } from '../../core/job';

const api = {
  run(data: ArrayBuffer, ops: PageOp[], onProgress: ProgressCb) {
    return organizePdf(new Uint8Array(data), ops, { onProgress });
  },
};
export type OrganizeWorkerApi = typeof api;
Comlink.expose(api);
