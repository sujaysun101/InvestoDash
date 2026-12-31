import { FREE_TIER_ANALYSIS_LIMIT } from "@/lib/constants";
import { UsageCounter } from "@/lib/types";

let mockUsed = 2;

export function getMockUsage(): UsageCounter {
  const limit = FREE_TIER_ANALYSIS_LIMIT;
  const used = mockUsed;
  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

export function incrementMockUsage(): UsageCounter {
  if (mockUsed < FREE_TIER_ANALYSIS_LIMIT) {
    mockUsed += 1;
  }
  return getMockUsage();
}

export function isMockUsageExhausted() {
  return getMockUsage().remaining <= 0;
}