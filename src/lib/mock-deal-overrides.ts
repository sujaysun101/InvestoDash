import {
  ActivityItem,
  Deal,
  DealAnalysis,
  DealFile,
  PipelineStage,
} from "@/lib/types";

type DealOverride = {
  status?: PipelineStage;
  company_name?: string;
  website_url?: string;
  stage?: string;
  sector?: string;
  notes_html?: string;
  activity?: ActivityItem[];
  deck_files?: DealFile[];
  analysis?: DealAnalysis;
};

const overrides = new Map<string, DealOverride>();

function timestampLabel() {
  return new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function setMockDealStatus(
  dealId: string,
  status: PipelineStage,
  previousStatus: PipelineStage,
) {
  const existing = overrides.get(dealId) ?? {};
  const activity: ActivityItem[] = existing.activity ?? [];
  activity.unshift({
    id: `status-${Date.now()}`,
    title: "Pipeline status updated",
    note: `Moved from ${previousStatus} to ${status}.`,
    timestamp: timestampLabel(),
  });

  overrides.set(dealId, {
    ...existing,
    status,
    activity,
  });
}

export function recordMockDealDeckUpload(
  dealId: string,
  file: Pick<DealFile, "file_name" | "storage_path" | "mime_type" | "created_at">,
) {
  const existing = overrides.get(dealId) ?? {};
  const activity: ActivityItem[] = existing.activity ?? [];
  activity.unshift({
    id: `deck-${Date.now()}`,
    title: "Pitch deck uploaded",
    note: `Stored ${file.file_name} for diligence.`,
    timestamp: timestampLabel(),
  });

  const deck_files: DealFile[] = existing.deck_files ?? [];
  deck_files.unshift({
    id: `deck-file-${Date.now()}`,
    ...file,
  });

  overrides.set(dealId, {
    ...existing,
    activity,
    deck_files,
  });
}

export function appendMockDealActivity(
  dealId: string,
  title: string,
  note: string,
) {
  const existing = overrides.get(dealId) ?? {};
  const activity: ActivityItem[] = existing.activity ?? [];
  activity.unshift({
    id: `activity-${Date.now()}`,
    title,
    note,
    timestamp: timestampLabel(),
  });

  overrides.set(dealId, {
    ...existing,
    activity,
  });
}

export function setMockDealAnalysis(dealId: string, analysis: DealAnalysis) {
  const existing = overrides.get(dealId) ?? {};
  const activity: ActivityItem[] = existing.activity ?? [];
  activity.unshift({
    id: `analysis-${Date.now()}`,
    title: "AI analysis complete",
    note: `Recommendation: ${analysis.recommendation.verdict}. Thesis fit ${analysis.thesis_fit_score}/100.`,
    timestamp: timestampLabel(),
  });

  overrides.set(dealId, {
    ...existing,
    analysis,
    activity,
  });
}

export function setMockDealDetails(
  dealId: string,
  details: Pick<
    Deal,
    "company_name" | "website_url" | "stage" | "sector" | "notes_html"
  >,
) {
  const existing = overrides.get(dealId) ?? {};
  const activity: ActivityItem[] = existing.activity ?? [];
  activity.unshift({
    id: `details-${Date.now()}`,
    title: "Deal details updated",
    note: "Company profile and notes were saved.",
    timestamp: timestampLabel(),
  });

  overrides.set(dealId, {
    ...existing,
    ...details,
    activity,
  });
}

export function applyMockOverrideToDeal(deal: Deal): Deal {
  const override = overrides.get(deal.id);
  if (!override) {
    return deal;
  }

  return {
    ...deal,
    status: override.status ?? deal.status,
    company_name: override.company_name ?? deal.company_name,
    website_url: override.website_url ?? deal.website_url,
    stage: override.stage ?? deal.stage,
    sector: override.sector ?? deal.sector,
    notes_html: override.notes_html ?? deal.notes_html,
    activity: [...(override.activity ?? []), ...deal.activity],
    deck_files: [...(override.deck_files ?? []), ...deal.deck_files],
    analysis: override.analysis ?? deal.analysis,
  };
}

export function applyMockOverrides(deals: Deal[]): Deal[] {
  return deals.map((deal) => applyMockOverrideToDeal(deal));
}