"use client";

import { useMemo } from "react";
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import { Deal } from "@/lib/types";

const SERIES_COLORS = [
  { stroke: "rgba(116, 227, 183, 1)", fill: "rgba(116, 227, 183, 0.22)" },
  { stroke: "rgba(41, 98, 255, 1)", fill: "rgba(41, 98, 255, 0.2)" },
  { stroke: "rgba(255, 180, 84, 1)", fill: "rgba(255, 180, 84, 0.18)" },
  { stroke: "rgba(180, 140, 255, 1)", fill: "rgba(180, 140, 255, 0.18)" },
] as const;

const METRICS = [
  { key: "team", label: "Team" },
  { key: "market", label: "Market" },
  { key: "traction", label: "Traction" },
  { key: "model", label: "Model" },
] as const;

export function CompareRadarChart({ deals }: { deals: Deal[] }) {
  const dealsWithAnalysis = useMemo(
    () => deals.filter((deal) => deal.analysis != null),
    [deals],
  );

  const chartData = useMemo(() => {
    return METRICS.map(({ key, label }) => {
      const row: Record<string, string | number> = { metric: label };
      for (const deal of dealsWithAnalysis) {
        const analysis = deal.analysis!;
        const score =
          key === "team"
            ? analysis.team_score.score
            : key === "market"
              ? analysis.market_score.score
              : key === "traction"
                ? analysis.traction_score.score
                : analysis.business_model_score.score;
        row[deal.id] = score;
      }
      return row;
    });
  }, [dealsWithAnalysis]);

  if (deals.length < 2) {
    return (
      <p className="text-sm text-muted-foreground">
        Select at least two deals above to see the score radar overlay.
      </p>
    );
  }

  if (dealsWithAnalysis.length < 2) {
    return (
      <p className="text-sm text-muted-foreground">
        Run analysis on at least two selected deals to see the score radar
        overlay.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData}>
            <PolarGrid stroke="rgba(255,255,255,0.12)" />
            <PolarAngleAxis
              dataKey="metric"
              tick={{ fill: "rgba(255,255,255,0.72)", fontSize: 12 }}
            />
            <Legend
              wrapperStyle={{ fontSize: 12, color: "rgba(255,255,255,0.72)" }}
            />
            {dealsWithAnalysis.map((deal, index) => {
              const palette = SERIES_COLORS[index % SERIES_COLORS.length];
              return (
                <Radar
                  key={deal.id}
                  name={deal.company_name}
                  dataKey={deal.id}
                  fill={palette.fill}
                  fillOpacity={1}
                  stroke={palette.stroke}
                  strokeWidth={2}
                />
              );
            })}
          </RadarChart>
        </ResponsiveContainer>
      </div>
      {dealsWithAnalysis.length < deals.length ? (
        <p className="text-xs text-muted-foreground">
          Deals without analysis are omitted from the chart.
        </p>
      ) : null}
    </div>
  );
}