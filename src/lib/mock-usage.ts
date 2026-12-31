import { mockUsage } from "@/lib/mock-data";
import { UsageCounter } from "@/lib/types";

let usageState: UsageCounter = { ...mockUsage };

export function getMockUsage(): UsageCounter {
  return { ...usageState };
}

export function isMockUsageExhausted(): boolean {
  return usageState.remaining <= 0;
}

export function incrementMockUsage(): UsageCounter {
  const used = Math.min(usageState.limit, usageState.used + 1);
  usageState = {
    used,
    limit: usageState.limit,
    remaining: Math.max(0, usageState.limit - used),
  };
  return getMockUsage();
}