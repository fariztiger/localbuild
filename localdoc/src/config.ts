export const SITE_NAME = 'LocalDoc';
export const ADS_ENABLED = import.meta.env.PUBLIC_ADS_ENABLED === 'true';
export const PRO_ENABLED = import.meta.env.PUBLIC_PRO_ENABLED === 'true';
export const ANALYTICS_DOMAIN = import.meta.env.PUBLIC_ANALYTICS_DOMAIN as string | undefined;
export const ANALYTICS_SRC = (import.meta.env.PUBLIC_ANALYTICS_SRC as string | undefined) || 'https://plausible.io/js/script.js';
