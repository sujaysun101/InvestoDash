import { AppShell } from "@/components/app-shell";
import { CompareDealsView } from "@/features/deals/components/compare-deals-view";
import { parseCompareDealIdsFromQuery } from "@/features/deals/lib/compare-defaults";
import { requireUser } from "@/lib/auth";
import { loadDashboardData } from "@/lib/data";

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
    <AppShell thesis={thesis} usage={usage} userEmail={user.email ?? null}>
      <CompareDealsView deals={deals} initialSelectedIds={initialSelectedIds} />
    </AppShell>
  );
}
