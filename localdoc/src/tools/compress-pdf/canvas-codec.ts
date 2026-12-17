/** Browser codec (runs inside the worker): OffscreenCanvas + createImageBitmap → JPEG. */
import { ToolError } from '../../core/errors';
import type { EncodedImage, EncodeOptions, ImageCodec } from './logic';

export function assertCanvasSupport(): void {
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined')
    throw new ToolError('unsupported', 'OffscreenCanvas is not available in this browser');
}

async function decodeJpeg(jpeg: Uint8Array): Promise<ImageBitmap> {
  const blob = new Blob([jpeg as unknown as BlobPart], { type: 'image/jpeg' });
  try {
    // PDF viewers ignore EXIF orientation, so we must as well.
    return await createImageBitmap(blob, { imageOrientation: 'none' } as ImageBitmapOptions);
  } catch {
    return createImageBitmap(blob);
  }
}

async function encodeBitmap(bmp: ImageBitmap, o: EncodeOptions): Promise<EncodedImage> {
  const scale = Math.min(1, o.maxDim / Math.max(bmp.width, bmp.height));
  const width = Math.max(1, Math.round(bmp.width * scale));
  const height = Math.max(1, Math.round(bmp.height * scale));
  const canvas = new OffscreenCanvas(width, height);
  const g = canvas.getContext('2d');
  if (!g) throw new ToolError('unsupported', 'Canvas 2D not available');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, width, height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, width, height);
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: o.quality });
  canvas.width = 0;
  canvas.height = 0;
  return { data: new Uint8Array(await blob.arrayBuffer()), width, height, channels: 3 };
}

export const canvasCodec: ImageCodec = {
  async recompressJpeg(jpeg, o) {
    const bmp = await decodeJpeg(jpeg);
    try {
      if (o.expect && (bmp.width !== o.expect.width || bmp.height !== o.expect.height)) return null;
      return await encodeBitmap(bmp, o);
    } finally {
      bmp.close();
    }
  },
  async encodeRaw(pixels, width, height, channels, o) {
    const rgba = new Uint8ClampedArray(width * height * 4);
    for (let i = 0, p = 0, q = 0; i < width * height; i++, q += 4) {
      if (channels === 3) {
        rgba[q] = pixels[p++]!;
        rgba[q + 1] = pixels[p++]!;
        rgba[q + 2] = pixels[p++]!;
      } else {
        const v = pixels[p++]!;
        rgba[q] = rgba[q + 1] = rgba[q + 2] = v;
      }
      rgba[q + 3] = 255;
    }
    const bmp = await createImageBitmap(new ImageData(rgba, width, height));
    try {
      return await encodeBitmap(bmp, o);
    } finally {
      bmp.close();
    }
  },
};
