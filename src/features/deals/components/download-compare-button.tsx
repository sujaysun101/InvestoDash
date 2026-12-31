"use client";

import { jsPDF } from "jspdf";

import { Button } from "@/components/ui/button";
import { Deal } from "@/lib/types";

const ROW_LABELS = [
  "Recommendation",
  "Team score",
  "Market score",
  "Traction score",
  "Business model",
  "Risk score",
  "Thesis fit",
  "Stage",
  "Sector",
] as const;

function cellValue(label: (typeof ROW_LABELS)[number], deal: Deal): string {
  const analysis = deal.analysis;
  switch (label) {
    case "Recommendation":
      return analysis?.recommendation.verdict ?? "N/A";
    case "Team score":
      return analysis?.team_score.score != null ? String(analysis.team_score.score) : "—";
    case "Market score":
      return analysis?.market_score.score != null ? String(analysis.market_score.score) : "—";
    case "Traction score":
      return analysis?.traction_score.score != null ? String(analysis.traction_score.score) : "—";
    case "Business model":
      return analysis?.business_model_score.score != null
        ? String(analysis.business_model_score.score)
        : "—";
    case "Risk score":
      return analysis?.overall_risk_score != null ? String(analysis.overall_risk_score) : "—";
    case "Thesis fit":
      return analysis?.thesis_fit_score != null ? String(analysis.thesis_fit_score) : "—";
    case "Stage":
      return deal.stage;
    case "Sector":
      return deal.sector;
    default:
      return "—";
  }
}

export function DownloadCompareButton({ deals }: { deals: Deal[] }) {
  if (deals.length < 2) {
    return null;
  }

  function download() {
    const doc = new jsPDF();
    const generated = new Date().toISOString().slice(0, 10);

    doc.setFontSize(20);
    doc.text("InvestoDash — Deal comparison", 16, 20);
    doc.setFontSize(10);
    doc.text(`Generated ${generated} · ${deals.length} deals`, 16, 28);

    let y = 40;
    const lineHeight = 6;
    const pageBottom = 285;

    doc.setFontSize(11);
    for (const label of ROW_LABELS) {
      if (y > pageBottom - 20) {
        doc.addPage();
        y = 20;
      }
      doc.setFont("helvetica", "bold");
      doc.text(label, 16, y);
      doc.setFont("helvetica", "normal");
      y += lineHeight;

      for (const deal of deals) {
        const line = `${deal.company_name}: ${cellValue(label, deal)}`;
        const wrapped = doc.splitTextToSize(line, 178);
        if (y + wrapped.length * lineHeight > pageBottom) {
          doc.addPage();
          y = 20;
        }
        doc.text(wrapped, 20, y);
        y += wrapped.length * lineHeight;
      }
      y += 4;
    }

    doc.save(`investodash-compare-${generated}.pdf`);
  }

  return (
    <Button type="button" variant="outline" onClick={download}>
      Export comparison PDF
    </Button>
  );
}