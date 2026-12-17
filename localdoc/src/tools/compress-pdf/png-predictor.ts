/** Undo PNG row filters (PDF /Predictor >= 10) for 8-bit-per-component data. Returns null if the data is malformed. */
export function pngUnpredict(data: Uint8Array, columns: number, colors: number): Uint8Array | null {
  const bpp = colors; // bytes per pixel at 8 bpc
  const rowBytes = columns * bpp;
  const stride = rowBytes + 1;
  if (rowBytes <= 0 || data.length % stride !== 0) return null;
  const rows = data.length / stride;
  const out = new Uint8Array(rows * rowBytes);
  for (let r = 0; r < rows; r++) {
    const filter = data[r * stride]!;
    const inOff = r * stride + 1;
    const outOff = r * rowBytes;
    const prevOff = outOff - rowBytes;
    for (let i = 0; i < rowBytes; i++) {
      const x = data[inOff + i]!;
      const a = i >= bpp ? out[outOff + i - bpp]! : 0;
      const b = r > 0 ? out[prevOff + i]! : 0;
      const c = r > 0 && i >= bpp ? out[prevOff + i - bpp]! : 0;
      let v: number;
      switch (filter) {
        case 0: v = x; break;
        case 1: v = x + a; break;
        case 2: v = x + b; break;
        case 3: v = x + ((a + b) >> 1); break;
        case 4: {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
          break;
        }
        default: return null;
      }
      out[outOff + i] = v & 0xff;
    }
  }
  return out;
}
