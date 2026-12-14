"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CompareRadarChart } from "@/features/deals/components/compare-radar-chart";
import { DownloadCompareButton } from "@/features/deals/components/download-compare-button";
import { CopyCompareLinkButton } from "@/features/deals/components/copy-compare-link-button";
import {
  buildComparePathFromIds,
  pickDefaultCompareDealIds,
} from "@/features/deals/lib/compare-defaults";
import { Deal } from "@/lib/types";
import { cn } from "@/lib/utils";

const SCORE_ROWS = new Set([
  "Team score",
  "Market score",
  "Traction score",
  "Business model",
  "Thesis fit",
]);

const rows: Array<{
  label: string;
  getter: (deal: Deal) => React.ReactNode;
  numeric?: (deal: Deal) => number | null;
  higherIsBetter?: boolean;
}> = [
  {
    label: "Recommendation",
    getter: (deal) => (
      <Badge>{deal.analysis?.recommendation.verdict ?? "N/A"}</Badge>
    ),
  },
  {
    label: "Team score",
    getter: (deal) => deal.analysis?.team_score.score ?? "—",
    numeric: (deal) => deal.analysis?.team_score.score ?? null,
    higherIsBetter: true,
  },
  {
    label: "Market score",
    getter: (deal) => deal.analysis?.market_score.score ?? "—",
    numeric: (deal) => deal.analysis?.market_score.score ?? null,
    higherIsBetter: true,
  },
  {
    label: "Traction score",
    getter: (deal) => deal.analysis?.traction_score.score ?? "—",
    numeric: (deal) => deal.analysis?.traction_score.score ?? null,
    higherIsBetter: true,
  },
  {
    label: "Business model",
    getter: (deal) => deal.analysis?.business_model_score.score ?? "—",
    numeric: (deal) => deal.analysis?.business_model_score.score ?? null,
    higherIsBetter: true,
  },
  {
    label: "Risk score",
    getter: (deal) => deal.analysis?.overall_risk_score ?? "—",
    numeric: (deal) => deal.analysis?.overall_risk_score ?? null,
    higherIsBetter: false,
  },
  {
    label: "Thesis fit",
    getter: (deal) => deal.analysis?.thesis_fit_score ?? "—",
    numeric: (deal) => deal.analysis?.thesis_fit_score ?? null,
    higherIsBetter: true,
  },
  { label: "Stage", getter: (deal) => deal.stage },
  { label: "Sector", getter: (deal) => deal.sector },
];

function leadingDealId(
  row: (typeof rows)[number],
  selectedDeals: Deal[],
): string | null {
  if (!row.numeric || selectedDeals.length < 2) {
    return null;
  }

  const scored = selectedDeals
    .map((deal) => ({ id: deal.id, value: row.numeric!(deal) }))
    .filter((entry): entry is { id: string; value: number } => entry.value != null);

  if (scored.length < 2) {
    return null;
  }

  const target = row.higherIsBetter
    ? Math.max(...scored.map((entry) => entry.value))
    : Math.min(...scored.map((entry) => entry.value));

  const winners = scored.filter((entry) => entry.value === target);
  return winners.length === 1 ? winners[0].id : null;
}

export function CompareDealsView({
  deals,
  initialSelectedIds,
}: {
  deals: Deal[];
  initialSelectedIds?: string[];
}) {
  const router = useRouter();
  const skippedInitialSync = useRef(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    initialSelectedIds?.length
      ? initialSelectedIds
      : pickDefaultCompareDealIds(deals),
  );

  useEffect(() => {
    if (!skippedInitialSync.current) {
      skippedInitialSync.current = true;
      return;
    }

    router.replace(buildComparePathFromIds(selectedIds), { scroll: false });
  }, [router, selectedIds]);

  const selectedDeals = useMemo(
    () => deals.filter((deal) => selectedIds.includes(deal.id)).slice(0, 4),
    [deals, selectedIds],
  );

  const analyzedCount = deals.filter((deal) => deal.analysis).length;

  function toggleDeal(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : current.length < 4
          ? [...current, id]
          : [...current.slice(1), id],
    );
  }

  if (deals.length === 0) {
    return (
      <div className="flex flex-col gap-8">
        <PageHeader analyzedCount={0} />
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            No deals in your pipeline yet. Add deals from the dashboard, run
            analysis, then return here to compare scores.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader analyzedCount={analyzedCount} />

      <Card>
        <CardHeader>
          <CardTitle>Pick deals</CardTitle>
          <CardDescription>
            Compare diligence scores, recommendation, risk, and thesis fit. Up to
            four deals at once.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {deals.map((deal) => {
            const selected = selectedIds.includes(deal.id);
            const hasAnalysis = deal.analysis != null;
            return (
              <Button
                key={deal.id}
                onClick={() => toggleDeal(deal.id)}
                variant={selected ? "secondary" : "outline"}
                className="gap-2"
              >
                {deal.company_name}
                <Badge
                  className="pointer-events-none text-[10px]"
                  variant={hasAnalysis ? "secondary" : "outline"}
                >
                  {hasAnalysis ? "Analyzed" : "Pending"}
                </Badge>
              </Button>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Score radar</CardTitle>
            <CardDescription>
              Overlay team, market, traction, and business-model scores for quick
              visual comparison.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyCompareLinkButton selectedIds={selectedIds} />
            <DownloadCompareButton deals={selectedDeals} />
          </div>
        </CardHeader>
        <CardContent>
          <CompareRadarChart deals={selectedDeals} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          {selectedDeals.length < 2 ? (
            <p className="mb-4 text-sm text-muted-foreground">
              Pick at least two deals above to populate the comparison table.
            </p>
          ) : null}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Metric</TableHead>
                {selectedDeals.map((deal) => (
                  <TableHead key={deal.id}>
                    <Link
                      className="text-primary hover:underline"
                      href={`/deals/${deal.id}`}
                    >
                      {deal.company_name}
                    </Link>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const leaderId = leadingDealId(row, selectedDeals);
                return (
                  <TableRow key={row.label}>
                    <TableCell className="font-medium">{row.label}</TableCell>
                    {selectedDeals.map((deal) => (
                      <TableCell
                        key={`${deal.id}-${row.label}`}
                        className={cn(
                          leaderId === deal.id &&
                            SCORE_ROWS.has(row.label) &&
                            "font-semibold text-primary",
                          leaderId === deal.id &&
                            row.label === "Risk score" &&
                            "font-semibold text-emerald-400",
                        )}
                      >
                        {row.getter(deal)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function PageHeader({ analyzedCount }: { analyzedCount: number }) {
  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
        Compare
      </p>
      <h1 className="text-4xl font-semibold tracking-tight">
        Side-by-side scoring across up to four deals.
      </h1>
      <p className="max-w-2xl text-sm text-muted-foreground">
        {analyzedCount >= 2
          ? `${analyzedCount} deals have diligence reports — radar and highlights favor analyzed companies.`
          : "Run analysis on at least two deals to unlock the score radar overlay."}
      </p>
    </section>
  );
}