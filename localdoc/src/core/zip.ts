import { zipSync } from 'fflate';
import { toBlob, uniqueName } from './format';

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/** Store-only ZIP (level 0): PDFs/JPEG/PNG are already compressed, so this is fast and low-memory. */
export function zipFiles(entries: ZipEntry[]): Blob {
  const used = new Set<string>();
  const files: Record<string, Uint8Array> = {};
  for (const e of entries) files[uniqueName(e.name, used)] = e.data;
  return toBlob(zipSync(files, { level: 0 }), 'application/zip');
}
