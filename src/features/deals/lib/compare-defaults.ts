import { Deal } from "@/lib/types";

/** Prefer analyzed deals so compare opens demo-ready when mock data is seeded. */
export function pickDefaultCompareDealIds(deals: Deal[], max = 4): string[] {
  const analyzed = deals.filter((deal) => deal.analysis != null);
  const pool = analyzed.length >= 2 ? analyzed : deals;
  return pool.slice(0, Math.min(max, Math.max(2, pool.length))).map((deal) => deal.id);
}