import { DealAnalysis, PipelineStage } from "@/lib/types";

const analysisByDealId = new Map<string, DealAnalysis>();
const statusByDealId = new Map<string, PipelineStage>();

export function getMockDealAnalysis(dealId: string): DealAnalysis | null {
  return analysisByDealId.get(dealId) ?? null;
}

export function setMockDealAnalysis(dealId: string, analysis: DealAnalysis) {
  analysisByDealId.set(dealId, analysis);
}

export function setMockDealStatus(dealId: string, status: PipelineStage) {
  statusByDealId.set(dealId, status);
}

export function applyMockOverridesToDeal<
  T extends { id: string; analysis: DealAnalysis | null; status: PipelineStage },
>(deal: T): T {
  const analysisOverride = getMockDealAnalysis(deal.id);
  const statusOverride = statusByDealId.get(deal.id);

  if (!analysisOverride && !statusOverride) {
    return deal;
  }

  return {
    ...deal,
    ...(analysisOverride ? { analysis: analysisOverride } : {}),
    ...(statusOverride ? { status: statusOverride } : {}),
  };
}

/** @deprecated Use applyMockOverridesToDeal */
export function applyMockAnalysisToDeal<
  T extends { id: string; analysis: DealAnalysis | null; status: PipelineStage },
>(deal: T): T {
  return applyMockOverridesToDeal(deal);
}