import { mockDeals } from "@/lib/mock-data";
import { getMockUsage } from "@/lib/mock-usage";
import {
  ActivityItem,
  Deal,
  DealAnalysis,
  DealFile,
  PipelineStage,
} from "@/lib/types";

const analysisByDealId = new Map<string, DealAnalysis>();
const statusByDealId = new Map<string, PipelineStage>();
const filesByDealId = new Map<string, DealFile[]>();
const activityByDealId = new Map<string, ActivityItem[]>();

type DealFieldPatch = Partial<{
  company_name: string;
  founder_name: string;
  website_url: string;
  stage: string;
  sector: string;
  notes_html: string;
}>;

const fieldsByDealId = new Map<string, DealFieldPatch>();
const createdDealsById = new Map<string, Deal>();

type CreateMockDealInput = {
  company_name: string;
  founder_name?: string;
  website_url?: string;
  stage: string;
  sector: string;
};

export function createMockDeal(input: CreateMockDealInput): Deal {
  const id = `deal-${crypto.randomUUID()}`;
  const activity: ActivityItem = {
    id: `mock-activity-${Date.now()}`,
    title: "Deal added to pipeline",
    note: `${input.company_name} was added to your inbox.`,
    timestamp: new Date().toLocaleString(),
  };

  const deal: Deal = {
    id,
    company_name: input.company_name,
    founder_name: input.founder_name ?? "",
    website_url: input.website_url ?? "",
    stage: input.stage,
    sector: input.sector,
    date_added: new Date().toISOString().slice(0, 10),
    status: "Inbox",
    notes_html: "",
    usage_remaining: getMockUsage().remaining,
    activity: [activity],
    analysis: null,
    files: [],
  };

  createdDealsById.set(id, deal);
  return applyMockOverridesToDeal(deal);
}

export function listAllMockDeals(): Deal[] {
  const created = Array.from(createdDealsById.values());
  return [...created, ...mockDeals].map((deal) => applyMockOverridesToDeal(deal));
}

export function getMockDealById(dealId: string): Deal | null {
  const created = createdDealsById.get(dealId);
  if (created) {
    return applyMockOverridesToDeal(created);
  }

  const base = mockDeals.find((deal) => deal.id === dealId);
  return base ? applyMockOverridesToDeal(base) : null;
}

export function getMockDealAnalysis(dealId: string): DealAnalysis | null {
  return analysisByDealId.get(dealId) ?? null;
}

export function setMockDealAnalysis(dealId: string, analysis: DealAnalysis) {
  analysisByDealId.set(dealId, analysis);
}

function getEffectiveMockDealStatus(dealId: string): PipelineStage | null {
  const override = statusByDealId.get(dealId);
  if (override) {
    return override;
  }

  return mockDeals.find((deal) => deal.id === dealId)?.status ?? null;
}

export function setMockDealStatus(
  dealId: string,
  status: PipelineStage,
): ActivityItem | null {
  const previousStatus = getEffectiveMockDealStatus(dealId);
  statusByDealId.set(dealId, status);

  if (!previousStatus || previousStatus === status) {
    return null;
  }

  const activity: ActivityItem = {
    id: `mock-activity-${Date.now()}`,
    title: "Pipeline status updated",
    note: `Moved from ${previousStatus} to ${status}.`,
    timestamp: new Date().toLocaleString(),
  };
  addMockDealActivity(dealId, activity);
  return activity;
}

export function setMockDealFields(
  dealId: string,
  patch: DealFieldPatch,
): ActivityItem {
  const current = fieldsByDealId.get(dealId) ?? {};
  fieldsByDealId.set(dealId, { ...current, ...patch });

  const activity: ActivityItem = {
    id: `mock-activity-${Date.now()}`,
    title: "Deal details updated",
    note: "Company profile and notes were saved.",
    timestamp: new Date().toLocaleString(),
  };
  addMockDealActivity(dealId, activity);
  return activity;
}

export function addMockDealFile(dealId: string, file: DealFile) {
  const current = filesByDealId.get(dealId) ?? [];
  filesByDealId.set(dealId, [file, ...current]);
}

export function addMockDealActivity(dealId: string, item: ActivityItem) {
  const current = activityByDealId.get(dealId) ?? [];
  activityByDealId.set(dealId, [item, ...current]);
}

export function getMockDealFile(
  dealId: string,
  fileId: string,
): DealFile | null {
  return filesByDealId.get(dealId)?.find((file) => file.id === fileId) ?? null;
}

export function applyMockOverridesToDeal<
  T extends {
    id: string;
    analysis: DealAnalysis | null;
    status: PipelineStage;
    company_name: string;
    founder_name: string;
    website_url: string;
    stage: string;
    sector: string;
    notes_html: string;
    files: DealFile[];
    activity: ActivityItem[];
  },
>(deal: T): T {
  const analysisOverride = getMockDealAnalysis(deal.id);
  const statusOverride = statusByDealId.get(deal.id);
  const fieldOverride = fieldsByDealId.get(deal.id);
  const fileOverride = filesByDealId.get(deal.id);
  const activityOverride = activityByDealId.get(deal.id);

  if (
    !analysisOverride &&
    !statusOverride &&
    !fieldOverride &&
    !fileOverride &&
    !activityOverride
  ) {
    return deal;
  }

  return {
    ...deal,
    ...(analysisOverride ? { analysis: analysisOverride } : {}),
    ...(statusOverride ? { status: statusOverride } : {}),
    ...(fieldOverride ?? {}),
    ...(fileOverride ? { files: [...fileOverride, ...deal.files] } : {}),
    ...(activityOverride
      ? { activity: [...activityOverride, ...deal.activity] }
      : {}),
  };
}

/** @deprecated Use applyMockOverridesToDeal */
export function applyMockAnalysisToDeal<
  T extends {
    id: string;
    analysis: DealAnalysis | null;
    status: PipelineStage;
    company_name: string;
    founder_name: string;
    website_url: string;
    stage: string;
    sector: string;
    notes_html: string;
    files: DealFile[];
    activity: ActivityItem[];
  },
>(deal: T): T {
  return applyMockOverridesToDeal(deal);
}