"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { useUsage } from "@/components/usage-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AnalysisPanel } from "@/features/analysis/components/analysis-panel";
import { DownloadReportButton } from "@/features/analysis/components/download-report-button";
import { Deal, DealAnalysis, ThesisProfile } from "@/lib/types";

export function RunAnalysisCard({
  deal,
  companyName,
  founderName,
  initialAnalysis,
  parsedDeckText,
  thesis,
}: {
  deal: Deal;
  companyName: string;
  founderName: string;
  initialAnalysis: DealAnalysis | null;
  parsedDeckText: string;
  thesis: ThesisProfile | null;
}) {
  const { usage, setUsage, refreshUsage } = useUsage();
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<DealAnalysis | null>(initialAnalysis);
  const [showPaywall, setShowPaywall] = useState(false);

  const disabledReason = useMemo(() => {
    if (!parsedDeckText) return "Upload a deck first.";
    if (!thesis) return "Complete the thesis profile first.";
    return null;
  }, [parsedDeckText, thesis]);

  async function runAnalysis() {
    if (!thesis || !parsedDeckText) {
      toast.error(disabledReason ?? "Deck and thesis are required.");
      return;
    }

    if (usage.remaining <= 0) {
      setShowPaywall(true);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/analysis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dealId: deal.id,
          companyName,
          founderName,
          extractedText: parsedDeckText,
          thesis,
        }),
      });

      if (response.status === 402) {
        await refreshUsage();
        setShowPaywall(true);
        return;
      }

      if (!response.ok) {
        throw new Error("Analysis request failed.");
      }

      const json = (await response.json()) as {
        analysis: DealAnalysis;
        usage: { used: number; limit: number; remaining: number };
      };
      setAnalysis(json.analysis);
      setUsage(json.usage);
      toast.success("Analysis complete.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not analyze deck.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
          <div>
            <p className="text-sm font-medium">AI analysis engine</p>
            <p className="text-sm text-muted-foreground">
              Claude Sonnet handles structured diligence, thesis fit, and web
              context generation.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={loading || Boolean(disabledReason)}
              onClick={runAnalysis}
            >
              {loading ? "Running analysis..." : "Run Analysis"}
            </Button>
            {analysis ? <DownloadReportButton analysis={analysis} deal={deal} /> : null}
          </div>
        </CardContent>
      </Card>

      {showPaywall ? (
        <Card className="border-primary/30 bg-primary/8">
          <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">
                You&apos;ve used your {usage.limit} free{" "}
                {usage.limit === 1 ? "analysis" : "analyses"}.
              </p>
              <p className="text-sm text-muted-foreground">
                Subscribe to unlock unlimited deal flow — $49/month.
              </p>
            </div>
            <Button onClick={() => setShowPaywall(false)} variant="outline">
              Dismiss
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {analysis ? <AnalysisPanel analysis={analysis} /> : null}
    </div>
  );
}
