import type { Lang } from '../i18n';
import { meta as merge } from './merge-pdf/meta';
import { meta as split } from './split-pdf/meta';
import { meta as compress } from './compress-pdf/meta';
import { meta as organize } from './organize-pdf/meta';
import { meta as jpg2pdf } from './jpg-to-pdf/meta';
import { meta as pdf2jpg } from './pdf-to-jpg/meta';
import type { ToolId, ToolMeta } from './types';

/** Single source of truth: homepage grid, routes, sitemap, JSON-LD and related links are all generated from this. */
export const TOOLS: ToolMeta[] = [merge, split, compress, organize, jpg2pdf, pdf2jpg];

export const toolById = (id: ToolId): ToolMeta => TOOLS.find((t) => t.id === id)!;
export const toolPath = (t: ToolMeta, lang: Lang) => `/${lang}/${t.content[lang].slug}/`;
export const findToolBySlug = (lang: Lang, slug: string) => TOOLS.find((t) => t.content[lang].slug === slug);
