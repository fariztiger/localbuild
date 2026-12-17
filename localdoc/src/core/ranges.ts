import { ToolError } from './errors';

const invalid = (m: string) => new ToolError('invalid_input', m);

/**
 * Parse "1-3, 5, 8-" into groups of 1-based page numbers.
 * "8-" means page 8 to the last page; "-3" means 1 to 3.
 */
export function parsePageRanges(input: string, pageCount: number): number[][] {
  const normalized = input.replace(/\s*-\s*/g, '-').trim();
  const parts = normalized.split(/[,;\s]+/).filter(Boolean);
  if (parts.length === 0) throw invalid('No page range given');
  return parts.map((part) => {
    let start: number;
    let end: number;
    const range = /^(\d*)-(\d*)$/.exec(part);
    if (range) {
      if (!range[1] && !range[2]) throw invalid(`Invalid range "${part}"`);
      start = range[1] ? Number(range[1]) : 1;
      end = range[2] ? Number(range[2]) : pageCount;
    } else if (/^\d+$/.test(part)) {
      start = end = Number(part);
    } else {
      throw invalid(`Invalid range "${part}"`);
    }
    if (start < 1 || end < start || end > pageCount) throw invalid(`Range "${part}" is outside 1–${pageCount}`);
    const pages: number[] = [];
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
  });
}

export function labelForPages(pages: number[]): string {
  const first = pages[0] ?? 0;
  const last = pages[pages.length - 1] ?? first;
  return first === last ? `p${first}` : `p${first}-${last}`;
}
