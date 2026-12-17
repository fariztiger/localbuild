import type { Lang } from '../i18n';
import type { ToolLimits } from '../core/limits';

export type ToolId = 'merge' | 'split' | 'compress' | 'organize' | 'jpg2pdf' | 'pdf2jpg';
export type Category = 'organize' | 'optimize' | 'convert';

export interface ToolContent {
  /** URL slug under /{lang}/ (localized for SEO) */
  slug: string;
  /** short card name */
  name: string;
  /** one-line card description */
  short: string;
  title: string;
  h1: string;
  description: string;
  keywords: string[];
  intro: string;
  steps: string[];
  faq: { q: string; a: string }[];
}

export interface ToolMeta {
  id: ToolId;
  category: Category;
  /** SVG path data(s), 24×24 stroke icon */
  icon: string[];
  limits: ToolLimits;
  related: ToolId[];
  content: Record<Lang, ToolContent>;
}
