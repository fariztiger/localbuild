/** Browser-only: convert any browser-decodable image (WebP, GIF, BMP…) to PNG bytes. */
export async function convertToPng(file: File): Promise<Uint8Array> {
  const bmp = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bmp.width;
    canvas.height = bmp.height;
    const g = canvas.getContext('2d');
    if (!g) throw new Error('Canvas unavailable');
    g.drawImage(bmp, 0, 0);
    const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), 'image/png'));
    canvas.width = 0;
    canvas.height = 0;
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    bmp.close();
  }
}
