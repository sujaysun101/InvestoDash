import { PipelineStage } from "@/lib/types";

/** Free-tier deck analyses per user (matches `usage_counters.limit_count` default). */
export const FREE_TIER_ANALYSIS_LIMIT = 3;

export const PIPELINE_STAGES: PipelineStage[] = [
  "Inbox",
  "Reviewing",
  "Exploring",
  "Due Diligence",
  "Passed",
  "Invested",
];

export const THESIS_SECTORS = [
  "Fintech",
  "B2B SaaS",
  "AI Infrastructure",
  "Developer Tools",
  "Healthtech",
  "Climate",
  "Vertical SaaS",
  "Consumer",
];
