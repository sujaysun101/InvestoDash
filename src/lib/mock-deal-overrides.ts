import { ActivityItem, Deal, PipelineStage } from "@/lib/types";

type DealOverride = {
  status?: PipelineStage;
  activity?: ActivityItem[];
};

const overrides = new Map<string, DealOverride>();

function timestampLabel() {
  return new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function setMockDealStatus(
  dealId: string,
  status: PipelineStage,
  previousStatus: PipelineStage,
) {
  const existing = overrides.get(dealId) ?? {};
  const activity: ActivityItem[] = existing.activity ?? [];
  activity.unshift({
    id: `status-${Date.now()}`,
    title: "Pipeline status updated",
    note: `Moved from ${previousStatus} to ${status}.`,
    timestamp: timestampLabel(),
  });

  overrides.set(dealId, {
    ...existing,
    status,
    activity,
  });
}

export function applyMockOverrideToDeal(deal: Deal): Deal {
  const override = overrides.get(deal.id);
  if (!override) {
    return deal;
  }

  return {
    ...deal,
    status: override.status ?? deal.status,
    activity: [...(override.activity ?? []), ...deal.activity],
  };
}

export function applyMockOverrides(deals: Deal[]): Deal[] {
  return deals.map((deal) => applyMockOverrideToDeal(deal));
}