import {
  ActivityItem,
  Deal,
  DealAnalysis,
  DealFile,
  PipelineStage,
} from "@/lib/types";

type DealAnalysisRow = {
  executive_summary: string;
  team_score: number;
  team_reasoning: string;
  market_score: number;
  market_reasoning: string;
  traction_score: number;
  traction_reasoning: string;
  business_model_score: number;
  business_model_reasoning: string;
  overall_risk_score: number;
  strengths: string[];
  red_flags: string[];
  missing_info: string[];
  recommendation: string;
  recommendation_rationale: string;
  thesis_fit_score: number;
  thesis_fit_reason: string;
  web_context: string;
  updated_at: string;
};

type DealActivityRow = {
  id: string;
  title: string;
  note: string;
  timestamp: string;
};

type DealFileRow = {
  id: string;
  file_name: string;
  mime_type: string;
  storage_path: string;
  created_at: string;
};

type DealRow = {
  id: string;
  company_name: string;
  founder_name: string;
  website_url: string;
  stage: string;
  sector: string;
  date_added: string;
  status: string;
  notes_html: string;
  deal_analysis?: DealAnalysisRow | DealAnalysisRow[] | null;
  deal_activity?: DealActivityRow[] | null;
  deal_files?: DealFileRow[] | null;
};

function normalizeAnalysisRow(
  row: DealAnalysisRow | DealAnalysisRow[] | null | undefined,
): DealAnalysisRow | null {
  if (!row) {
    return null;
  }
  return Array.isArray(row) ? (row[0] ?? null) : row;
}

function mapAnalysisRow(row: DealAnalysisRow): DealAnalysis {
  const verdict = row.recommendation as DealAnalysis["recommendation"]["verdict"];

  return {
    executive_summary: row.executive_summary,
    team_score: { score: row.team_score, reasoning: row.team_reasoning },
    market_score: { score: row.market_score, reasoning: row.market_reasoning },
    traction_score: {
      score: row.traction_score,
      reasoning: row.traction_reasoning,
    },
    business_model_score: {
      score: row.business_model_score,
      reasoning: row.business_model_reasoning,
    },
    overall_risk_score: row.overall_risk_score,
    strengths: row.strengths,
    red_flags: row.red_flags,
    missing_info: row.missing_info,
    recommendation: {
      verdict,
      rationale: row.recommendation_rationale,
    },
    thesis_fit_score: row.thesis_fit_score,
    thesis_fit_reason: row.thesis_fit_reason,
    web_context: row.web_context,
    analyzed_at: row.updated_at,
  };
}

function mapActivityRows(rows: DealActivityRow[] | null | undefined): ActivityItem[] {
  if (!rows?.length) {
    return [];
  }

  return [...rows]
    .sort(
      (left, right) =>
        new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
    )
    .map((row) => ({
      id: row.id,
      title: row.title,
      note: row.note,
      timestamp: new Date(row.timestamp).toLocaleString(),
    }));
}

function mapFileRows(rows: DealFileRow[] | null | undefined): DealFile[] {
  if (!rows?.length) {
    return [];
  }

  return [...rows]
    .sort(
      (left, right) =>
        new Date(right.created_at).getTime() - new Date(left.created_at).getTime(),
    )
    .map((row) => ({
      id: row.id,
      file_name: row.file_name,
      mime_type: row.mime_type,
      storage_path: row.storage_path,
      created_at: new Date(row.created_at).toLocaleString(),
    }));
}

export function mapDealRow(row: DealRow, usageRemaining: number): Deal {
  const analysisRow = normalizeAnalysisRow(row.deal_analysis);

  return {
    id: row.id,
    company_name: row.company_name,
    founder_name: row.founder_name,
    website_url: row.website_url,
    stage: row.stage,
    sector: row.sector,
    date_added: row.date_added,
    status: row.status as PipelineStage,
    notes_html: row.notes_html,
    usage_remaining: usageRemaining,
    activity: mapActivityRows(row.deal_activity),
    analysis: analysisRow ? mapAnalysisRow(analysisRow) : null,
    files: mapFileRows(row.deal_files),
  };
}

export const dealRelationsSelect =
  "*, deal_analysis (*), deal_activity (id, title, note, timestamp), deal_files (id, file_name, mime_type, storage_path, created_at)";