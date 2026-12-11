"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PIPELINE_STAGES } from "@/lib/constants";
import { Deal, PipelineStage } from "@/lib/types";

export function DealBoard({ deals }: { deals: Deal[] }) {
  const [localDeals, setLocalDeals] = useState(deals);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [activeDropStage, setActiveDropStage] = useState<PipelineStage | null>(
    null,
  );
  const [movingDealId, setMovingDealId] = useState<string | null>(null);

  useEffect(() => {
    setLocalDeals(deals);
  }, [deals]);

  async function moveDeal(dealId: string, status: PipelineStage) {
    const deal = localDeals.find((item) => item.id === dealId);
    if (!deal || deal.status === status) {
      return;
    }

    const previous = localDeals;
    setLocalDeals((current) =>
      current.map((item) => (item.id === dealId ? { ...item, status } : item)),
    );
    setMovingDealId(dealId);

    try {
      const response = await fetch(`/api/deals/${dealId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Status update failed");
      }

      toast.success(`Moved to ${status}.`);
    } catch {
      setLocalDeals(previous);
      toast.error("Could not update pipeline status. Try again.");
    } finally {
      setMovingDealId((current) => (current === dealId ? null : current));
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-6">
      {PIPELINE_STAGES.map((stage) => {
        const stageDeals = localDeals.filter((deal) => deal.status === stage);
        const isDropTarget = activeDropStage === stage;

        return (
          <Card
            key={stage}
            className={`min-h-[520px] transition-colors ${
              isDropTarget ? "border-primary/50 bg-primary/5" : ""
            }`}
            onDragLeave={(event) => {
              if (event.currentTarget.contains(event.relatedTarget as Node)) {
                return;
              }
              setActiveDropStage((current) => (current === stage ? null : current));
            }}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              setActiveDropStage(stage);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setActiveDropStage(null);
              const dealId = event.dataTransfer.getData("text/deal-id");
              if (dealId) {
                void moveDeal(dealId, stage);
              }
            }}
          >
            <CardHeader>
              <CardTitle className="text-base">{stage}</CardTitle>
              <CardDescription>{stageDeals.length} deals</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {stageDeals.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/60 px-4 py-6 text-sm text-muted-foreground">
                  Drop a deal here or move one from another column.
                </div>
              ) : (
                stageDeals.map((deal) => (
                  <DealCard
                    key={deal.id}
                    deal={deal}
                    dragging={draggingId === deal.id}
                    moving={movingDealId === deal.id}
                    onDragEnd={() => setDraggingId(null)}
                    onDragStart={() => setDraggingId(deal.id)}
                  />
                ))
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function DealCard({
  deal,
  dragging,
  moving,
  onDragEnd,
  onDragStart,
}: {
  deal: Deal;
  dragging: boolean;
  moving: boolean;
  onDragEnd: () => void;
  onDragStart: () => void;
}) {
  const fit = deal.analysis?.thesis_fit_score ?? 0;
  const risk = deal.analysis?.overall_risk_score ?? 0;

  return (
    <div
      draggable
      className={`rounded-2xl border border-border/60 bg-secondary/25 p-4 transition-transform ${
        dragging || moving
          ? "opacity-60"
          : "hover:-translate-y-0.5 hover:border-primary/30"
      }`}
      onDragEnd={onDragEnd}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/deal-id", deal.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
    >
      <Link className="block" href={`/deals/${deal.id}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-medium">{deal.company_name}</p>
            <p className="mt-1 text-xs text-muted-foreground">{deal.date_added}</p>
          </div>
          <Badge>{deal.sector}</Badge>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant={fit >= 8 ? "secondary" : fit >= 5 ? "outline" : "destructive"}>
            Fit {fit || "—"}
          </Badge>
          <Badge variant={risk >= 7 ? "destructive" : "outline"}>
            Risk {risk || "—"}
          </Badge>
        </div>
      </Link>
      <p className="mt-3 text-[11px] uppercase tracking-wide text-muted-foreground">
        Drag to another column
      </p>
    </div>
  );
}