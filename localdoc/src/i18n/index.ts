import { en, type Dict } from './en';
import { ms } from './ms';

export type Lang = 'en' | 'ms';
export const LANGS: Lang[] = ['en', 'ms'];
export const LANG_LABEL: Record<Lang, string> = { en: 'English', ms: 'Bahasa Melayu' };
export const HTML_LANG: Record<Lang, string> = { en: 'en', ms: 'ms' };
const dicts: Record<Lang, Dict> = { en, ms };

export function strings(lang: Lang): Dict {
  return dicts[lang];
}
export function isLang(v: string | undefined): v is Lang {
  return v === 'en' || v === 'ms';
}
export type { Dict };
