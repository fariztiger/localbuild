/** Returns EXIF orientation (1–8) of a JPEG, or 1 if absent. Only reads the APP1 header. */
export function readJpegOrientation(d: Uint8Array): number {
  const b = (p: number) => d[p] ?? 0;
  if (b(0) !== 0xff || b(1) !== 0xd8) return 1;
  let off = 2;
  while (off + 4 < d.length) {
    if (b(off) !== 0xff) return 1;
    const marker = b(off + 1);
    const len = (b(off + 2) << 8) | b(off + 3);
    if (marker === 0xe1 && b(off + 4) === 0x45 && b(off + 5) === 0x78 && b(off + 6) === 0x69 && b(off + 7) === 0x66) {
      const t = off + 10;
      const le = b(t) === 0x49;
      const u16 = (p: number) => (le ? b(p) | (b(p + 1) << 8) : (b(p) << 8) | b(p + 1));
      const u32 = (p: number) => (le ? u16(p) | (u16(p + 2) << 16) : (u16(p) << 16) | u16(p + 2));
      const ifd = t + u32(t + 4);
      const n = u16(ifd);
      for (let i = 0; i < n; i++) {
        const e = ifd + 2 + i * 12;
        if (u16(e) === 0x0112) {
          const v = u16(e + 8);
          return v >= 1 && v <= 8 ? v : 1;
        }
      }
      return 1;
    }
    if (marker === 0xda) return 1;
    off += 2 + len;
  }
  return 1;
}
