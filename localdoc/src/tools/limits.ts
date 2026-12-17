import { DEFAULT_LIMITS, type ToolLimits } from '../core/limits';

export const STANDARD_LIMITS: ToolLimits = DEFAULT_LIMITS;
/** Rasterising tools hold decoded pixels in memory, so they get tighter mobile limits. */
export const HEAVY_LIMITS: ToolLimits = { desktopWarnMB: 50, desktopMaxMB: 100, mobileWarnMB: 20, mobileMaxMB: 40 };
