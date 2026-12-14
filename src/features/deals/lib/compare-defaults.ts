import { Deal } from "@/lib/types";

/** Prefer analyzed deals so compare opens demo-ready when mock data is seeded. */
export function pickDefaultCompareDealIds(deals: Deal[], max = 4): string[] {
  const analyzed = deals.filter((deal) => deal.analysis != null);
  const pool = analyzed.length >= 2 ? analyzed : deals;
  return pool
    .slice(0, Math.min(max, Math.max(2, pool.length)))
    .map((deal) => deal.id);
}

export function parseCompareDealIdsFromQuery(
  raw: string | undefined,
  deals: Deal[],
  max = 4,
): string[] | null {
  if (!raw?.trim()) {
    return null;
  }

  const uniqueIds = Array.from(
    new Set(
      raw
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    ),
  );

  const validIds = uniqueIds.filter((id) => deals.some((deal) => deal.id === id));
  if (validIds.length < 2) {
    return null;
  }

  return validIds.slice(0, max);
}

/** Compare route path for a selection (query only when two or more deals). */
export function buildComparePathFromIds(ids: string[]): string {
  return ids.length >= 2 ? `/compare?deals=${ids.join(",")}` : "/compare";
}

/** Deep-link into compare with the best default selection for demos. */
export function buildCompareHref(deals: Deal[], max = 4): string {
  return buildComparePathFromIds(pickDefaultCompareDealIds(deals, max));
}

/** Compare view with this deal plus other analyzed deals (for deal room deep links). */
export function buildCompareHrefForDeal(
  deal: Deal,
  deals: Deal[],
  max = 4,
): string | null {
  if (!deal.analysis) {
    return null;
  }

  const analyzed = deals.filter((item) => item.analysis != null);
  if (analyzed.length < 2) {
    return null;
  }

  const ids = [deal.id];
  for (const item of analyzed) {
    if (item.id === deal.id || ids.length >= max) {
      continue;
    }
    ids.push(item.id);
  }

  return ids.length >= 2 ? buildComparePathFromIds(ids) : null;
}