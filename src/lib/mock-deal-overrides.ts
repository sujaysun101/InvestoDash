import { DealAnalysis } from "@/lib/types";

const analysisByDealId = new Map<string, DealAnalysis>();

export function getMockDealAnalysis(dealId: string): DealAnalysis | null {
  return analysisByDealId.get(dealId) ?? null;
}

export function setMockDealAnalysis(dealId: string, analysis: DealAnalysis) {
  analysisByDealId.set(dealId, analysis);
}

export function applyMockAnalysisToDeal<T extends { id: string; analysis: DealAnalysis | null }>(
  deal: T,
): T {
  const override = getMockDealAnalysis(deal.id);
  if (!override) {
    return deal;
  }
  return { ...deal, analysis: override };
}