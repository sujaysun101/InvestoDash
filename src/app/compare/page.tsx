import type { Metadata } from "next";

import { AppShell } from "@/components/app-shell";
import { CompareDealsView } from "@/features/deals/components/compare-deals-view";
import {
  parseCompareDealIdsFromQuery,
  pickDefaultCompareDealIds,
} from "@/features/deals/lib/compare-defaults";
import { requireUser } from "@/lib/auth";
import { loadDashboardData } from "@/lib/data";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { deals?: string };
}): Promise<Metadata> {
  const { deals } = await loadDashboardData();
  const ids =
    parseCompareDealIdsFromQuery(searchParams.deals, deals) ??
    pickDefaultCompareDealIds(deals);

  if (ids.length >= 2) {
    const names = ids
      .map((id) => deals.find((deal) => deal.id === id)?.company_name)
      .filter((name): name is string => Boolean(name));

    if (names.length >= 2) {
      const label = names.slice(0, 4).join(" · ");
      return {
        title: `Compare: ${label}`,
        description: `Side-by-side diligence scores for ${names.join(", ")}.`,
      };
    }
  }

  return {
    title: "Compare deals",
    description:
      "Score up to four opportunities side-by-side with radar charts and PDF export.",
  };
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: { deals?: string };
}) {
  const user = await requireUser();
  const { deals, thesis, usage } = await loadDashboardData();
  const initialSelectedIds =
    parseCompareDealIdsFromQuery(searchParams.deals, deals) ?? undefined;

  return (
    <AppShell
      isDemoWorkspace={user.isDemo}
      thesis={thesis}
      usage={usage}
      userEmail={user.email ?? null}
    >
      <CompareDealsView deals={deals} initialSelectedIds={initialSelectedIds} />
    </AppShell>
  );
}
