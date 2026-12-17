export const MB = 1024 * 1024;

export interface ToolLimits {
  desktopWarnMB: number;
  desktopMaxMB: number;
  mobileWarnMB: number;
  mobileMaxMB: number;
}

export const DEFAULT_LIMITS: ToolLimits = { desktopWarnMB: 50, desktopMaxMB: 100, mobileWarnMB: 25, mobileMaxMB: 50 };

export interface ResolvedLimits {
  warnBytes: number;
  maxBytes: number;
  mobile: boolean;
}

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const iPadOS = /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod|Android/i.test(ua) || iPadOS;
}

export function resolveLimits(l: ToolLimits = DEFAULT_LIMITS, mobile = isMobileDevice()): ResolvedLimits {
  return mobile
    ? { warnBytes: l.mobileWarnMB * MB, maxBytes: l.mobileMaxMB * MB, mobile }
    : { warnBytes: l.desktopWarnMB * MB, maxBytes: l.desktopMaxMB * MB, mobile };
}

export type SizeStatus = 'ok' | 'warn' | 'block';
export function checkSize(totalBytes: number, limits: ResolvedLimits): SizeStatus {
  if (totalBytes > limits.maxBytes) return 'block';
  if (totalBytes > limits.warnBytes) return 'warn';
  return 'ok';
}
