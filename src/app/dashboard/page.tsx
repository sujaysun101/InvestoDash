import type { Metadata } from "next";

import { AppShell } from "@/components/app-shell";
import { AddDealPanel } from "@/features/deals/components/add-deal-panel";
import { DealBoard } from "@/features/deals/components/deal-board";
import { PipelineSummary } from "@/features/deals/components/pipeline-summary";
import { requireUser } from "@/lib/auth";
import { loadDashboardData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Pipeline",
  description: "Kanban deal flow from inbox through invested.",
};

export default async function DashboardPage() {
  const user = await requireUser();
  const { deals, thesis, usage } = await loadDashboardData();

  return (
    <AppShell
      isDemoWorkspace={user.isDemo}
      thesis={thesis}
      usage={usage}
      userEmail={user.email ?? null}
    >
      <div className="flex flex-col gap-8">
        <section className="flex flex-col gap-3">
          <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
            Pipeline
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            Track deals from inbox to invested.
          </h1>
        </section>
        <AddDealPanel />
        <PipelineSummary deals={deals} />
        <DealBoard deals={deals} />
      </div>
    </AppShell>
  );
}