import {
  ActivityItem,
  Deal,
  DealAnalysis,
  DealFile,
  PipelineStage,
} from "@/lib/types";

type DbDealRow = {
  id: string;
  company_name: string;
  founder_name: string;
  website_url: string;
  stage: string;
  sector: string;
  date_added: string;
  status: string;
  notes_html: string;
  deal_analysis?: DbDealAnalysisRow | DbDealAnalysisRow[] | null;
  deal_activity?: DbActivityRow[] | null;
  deal_files?: DbDealFileRow[] | null;
};

type DbDealFileRow = {
  id: string;
  file_name: string;
  storage_path: string;
  mime_type: string;
  created_at: string;
};

type DbDealAnalysisRow = {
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

type DbActivityRow = {
  id: string;
  title: string;
  note: string;
  timestamp: string;
};

function normalizeAnalysis(
  value: DbDealRow["deal_analysis"],
): DbDealAnalysisRow | null {
  if (!value) {
    return null;
  }
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value;
}

function mapAnalysis(row: DbDealAnalysisRow | null): DealAnalysis | null {
  if (!row) {
    return null;
  }

  const verdict = row.recommendation;
  const recommendationVerdict =
    verdict === "PASS" || verdict === "EXPLORE" || verdict === "STRONG_YES"
      ? verdict
      : "EXPLORE";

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
    strengths: row.strengths ?? [],
    red_flags: row.red_flags ?? [],
    missing_info: row.missing_info ?? [],
    recommendation: {
      verdict: recommendationVerdict,
      rationale: row.recommendation_rationale,
    },
    thesis_fit_score: row.thesis_fit_score,
    thesis_fit_reason: row.thesis_fit_reason,
    web_context: row.web_context,
    analyzed_at: row.updated_at,
  };
}

function mapDeckFiles(rows: DbDealFileRow[] | null | undefined): DealFile[] {
  if (!rows?.length) {
    return [];
  }

  return [...rows]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .map((file) => ({
      id: file.id,
      file_name: file.file_name,
      storage_path: file.storage_path,
      mime_type: file.mime_type,
      created_at: file.created_at,
    }));
}

function mapActivity(rows: DbActivityRow[] | null | undefined): ActivityItem[] {
  if (!rows?.length) {
    return [];
  }

  return [...rows]
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    )
    .map((item) => ({
      id: item.id,
      title: item.title,
      note: item.note,
      timestamp: new Date(item.timestamp).toLocaleString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    }));
}

export function mapDealRow(row: DbDealRow, usageRemaining: number): Deal {
  return {
    id: row.id,
    company_name: row.company_name,
    founder_name: row.founder_name ?? "",
    website_url: row.website_url ?? "",
    stage: row.stage,
    sector: row.sector,
    date_added: row.date_added,
    status: row.status as PipelineStage,
    notes_html: row.notes_html ?? "",
    usage_remaining: usageRemaining,
    activity: mapActivity(row.deal_activity),
    analysis: mapAnalysis(normalizeAnalysis(row.deal_analysis)),
    deck_files: mapDeckFiles(row.deal_files),
  };
}