import sharp from 'sharp';
import type { EncodedImage, EncodeOptions, ImageCodec } from '../../src/tools/compress-pdf/logic';

/** Node implementation of the ImageCodec contract, used to run the real compression pipeline in tests. */
const resize = { fit: 'inside' as const, withoutEnlargement: true };
export const sharpCodec: ImageCodec = {
  async recompressJpeg(jpeg: Uint8Array, o: EncodeOptions): Promise<EncodedImage | null> {
    const meta = await sharp(jpeg).metadata();
    if (o.expect && (meta.width !== o.expect.width || meta.height !== o.expect.height)) return null;
    const { data, info } = await sharp(jpeg)
      .resize(o.maxDim, o.maxDim, resize)
      .jpeg({ quality: Math.round(o.quality * 100) })
      .toBuffer({ resolveWithObject: true });
    return { data: new Uint8Array(data), width: info.width, height: info.height, channels: 3 };
  },
  async encodeRaw(pixels, width, height, channels, o): Promise<EncodedImage | null> {
    const { data, info } = await sharp(Buffer.from(pixels), { raw: { width, height, channels } })
      .resize(o.maxDim, o.maxDim, resize)
      .jpeg({ quality: Math.round(o.quality * 100) })
      .toBuffer({ resolveWithObject: true });
    return { data: new Uint8Array(data), width: info.width, height: info.height, channels: 3 };
  },
};
