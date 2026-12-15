import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { DealRoom } from "@/features/deals/components/deal-room";
import { requireUser } from "@/lib/auth";
import { loadDashboardData, loadDealById } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const deal = await loadDealById(params.id);
  if (!deal) {
    return { title: "Deal" };
  }

  if (deal.analysis) {
    const verdict = deal.analysis.recommendation.verdict.replace("_", " ");
    return {
      title: deal.company_name,
      description: `${deal.company_name} — ${verdict} · thesis fit ${deal.analysis.thesis_fit_score}/10.`,
    };
  }

  return {
    title: deal.company_name,
    description: `${deal.company_name} — deal room, deck upload, and pipeline updates.`,
  };
}

export default async function DealPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireUser();

  if (!user) {
    redirect("/login");
  }

  const [{ thesis, usage, deals }, deal] = await Promise.all([
    loadDashboardData(),
    loadDealById(params.id),
  ]);

  if (!deal) {
    notFound();
  }

  return (
    <AppShell
      isDemoWorkspace={user.isDemo}
      thesis={thesis}
      usage={usage}
      userEmail={user.email ?? null}
    >
      <DealRoom deal={deal} pipelineDeals={deals} thesis={thesis} />
    </AppShell>
  );
}
