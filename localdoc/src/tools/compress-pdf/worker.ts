import * as Comlink from 'comlink';
import { compressPdf, type CompressResult, type Preset } from './logic';
import { assertCanvasSupport, canvasCodec } from './canvas-codec';
import type { ProgressCb } from '../../core/job';

const api = {
  run(data: ArrayBuffer, preset: Preset, onProgress: ProgressCb): Promise<CompressResult> {
    assertCanvasSupport();
    return compressPdf(new Uint8Array(data), { preset, codec: canvasCodec, onProgress });
  },
};
export type CompressWorkerApi = typeof api;
Comlink.expose(api);
