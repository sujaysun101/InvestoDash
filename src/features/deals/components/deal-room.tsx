"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, GitCompareArrows, Globe } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DeckUpload } from "@/features/analysis/components/deck-upload";
import { RunAnalysisCard } from "@/features/analysis/components/run-analysis-button";
import { buildCompareHrefForDeal } from "@/features/deals/lib/compare-defaults";
import { PIPELINE_STAGES } from "@/lib/constants";
import {
  ActivityItem,
  Deal,
  DealFile,
  PipelineStage,
  ThesisProfile,
} from "@/lib/types";

export function DealRoom({
  deal,
  thesis,
  pipelineDeals,
}: {
  deal: Deal;
  thesis: ThesisProfile | null;
  pipelineDeals: Deal[];
}) {
  const compareHref = buildCompareHrefForDeal(deal, pipelineDeals);
  const [companyName, setCompanyName] = useState(deal.company_name);
  const [websiteUrl, setWebsiteUrl] = useState(deal.website_url);
  const [companyStage, setCompanyStage] = useState(deal.stage);
  const [sector, setSector] = useState(deal.sector);
  const [notes, setNotes] = useState(deal.notes_html);
  const [status, setStatus] = useState(deal.status);
  const [files, setFiles] = useState<DealFile[]>(deal.files);
  const [activity, setActivity] = useState<ActivityItem[]>(deal.activity);
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingDeal, setSavingDeal] = useState(false);
  const [parsedDeckText, setParsedDeckText] = useState("");

  async function updateStatus(nextStatus: PipelineStage) {
    if (nextStatus === status || savingStatus) {
      return;
    }

    const previous = status;
    setStatus(nextStatus);
    setSavingStatus(true);

    try {
      const response = await fetch(`/api/deals/${deal.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) {
        throw new Error("Status update failed");
      }

      const payload = (await response.json()) as {
        activity?: ActivityItem;
      };

      if (payload.activity) {
        setActivity((current) => [payload.activity!, ...current]);
      }
    } catch {
      setStatus(previous);
      toast.error("Could not save pipeline status.");
    } finally {
      setSavingStatus(false);
    }
  }

  async function saveDealDetails() {
    setSavingDeal(true);
    try {
      const response = await fetch(`/api/deals/${deal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName,
          website_url: websiteUrl,
          stage: companyStage,
          sector,
          notes_html: notes,
        }),
      });

      if (!response.ok) {
        throw new Error("Save failed");
      }

      const payload = (await response.json()) as {
        activity?: ActivityItem;
      };

      if (payload.activity) {
        setActivity((current) => [payload.activity!, ...current]);
      }

      toast.success("Deal details saved.");
    } catch {
      toast.error("Could not save deal details.");
    } finally {
      setSavingDeal(false);
    }
  }

  async function downloadFile(file: DealFile) {
    try {
      const response = await fetch(
        `/api/deals/${deal.id}/files/${file.id}/download`,
      );
      if (!response.ok) {
        throw new Error("Download failed");
      }

      const payload = (await response.json()) as {
        url: string | null;
        message?: string;
        file_name: string;
      };

      if (payload.url) {
        window.open(payload.url, "_blank", "noopener,noreferrer");
        return;
      }

      toast.message(payload.message ?? "Download unavailable in demo mode.");
    } catch {
      toast.error("Could not fetch download link.");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-3">
          <Button asChild className="w-fit" variant="ghost">
            <Link href="/dashboard">
              <ArrowLeft />
              Back to pipeline
            </Link>
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-tight">
                {companyName}
              </h1>
              <Badge>{sector}</Badge>
              <Badge variant="outline">{status}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {companyStage} · Added {deal.date_added}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {compareHref ? (
            <Button asChild variant="secondary">
              <Link href={compareHref}>
                <GitCompareArrows />
                Compare deals
              </Link>
            </Button>
          ) : null}
          <Button
            asChild={Boolean(websiteUrl.trim())}
            disabled={!websiteUrl.trim()}
            variant="outline"
          >
            {websiteUrl.trim() ? (
              <a href={websiteUrl} rel="noreferrer" target="_blank">
                <Globe />
                Visit website
              </a>
            ) : (
              <>
                <Globe />
                Visit website
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Deal room</CardTitle>
              <CardDescription>
                Keep canonical company data, notes, status, and activity in one
                place.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Company name">
                  <Input
                    value={companyName}
                    onChange={(event) => setCompanyName(event.target.value)}
                  />
                </Field>
                <Field label="Website URL">
                  <Input
                    value={websiteUrl}
                    onChange={(event) => setWebsiteUrl(event.target.value)}
                  />
                </Field>
                <Field label="Stage">
                  <Input
                    value={companyStage}
                    onChange={(event) => setCompanyStage(event.target.value)}
                  />
                </Field>
                <Field label="Sector">
                  <Input
                    value={sector}
                    onChange={(event) => setSector(event.target.value)}
                  />
                </Field>
              </div>

              <Field label="Pipeline status">
                <div className="flex flex-wrap gap-3">
                  {PIPELINE_STAGES.map((stage) => (
                    <Button
                      key={stage}
                      disabled={savingStatus}
                      onClick={() => void updateStatus(stage)}
                      type="button"
                      variant={status === stage ? "secondary" : "outline"}
                    >
                      {stage}
                    </Button>
                  ))}
                </div>
              </Field>

              <Field label="Notes">
                <Textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </Field>

              <Button
                disabled={savingDeal}
                onClick={() => void saveDealDetails()}
                type="button"
              >
                {savingDeal ? "Saving..." : "Save deal details"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Deck upload</CardTitle>
              <CardDescription>
                Pitch decks are stored in Supabase Storage and parsed client-side.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <DeckUpload
                dealId={deal.id}
                onDeckParsed={setParsedDeckText}
                onFileRegistered={({ file, activity: uploadActivity }) => {
                  setFiles((current) => [file, ...current]);
                  if (uploadActivity) {
                    setActivity((current) => [uploadActivity, ...current]);
                  }
                }}
              />
              {files.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium">Stored decks</p>
                  {files.map((file) => (
                    <button
                      key={file.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-secondary/25 px-4 py-3 text-left transition-colors hover:border-primary/30"
                      onClick={() => void downloadFile(file)}
                      type="button"
                    >
                      <span className="truncate text-sm">{file.file_name}</span>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                        {file.created_at}
                        <Download className="size-4" />
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No decks on file yet. Upload a PDF or PPTX to persist metadata
                  and run analysis.
                </p>
              )}
              {parsedDeckText ? (
                <div className="rounded-2xl border border-border/60 bg-secondary/30 p-4 text-sm text-muted-foreground">
                  {parsedDeckText.slice(0, 320)}...
                </div>
              ) : null}
            </CardContent>
          </Card>

          <RunAnalysisCard
            companyName={companyName}
            deal={deal}
            founderName={deal.founder_name}
            initialAnalysis={deal.analysis}
            parsedDeckText={parsedDeckText}
            thesis={thesis}
          />
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Activity log</CardTitle>
              <CardDescription>
                Timeline of diligence notes and pipeline changes.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {activity.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Activity from uploads and pipeline moves will show up here.
                </p>
              ) : null}
              {activity.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border/60 bg-secondary/30 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.timestamp}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.note}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Investment thesis alignment</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm text-muted-foreground">
              {thesis ? (
                <>
                  <p>Sectors: {thesis.sectors.join(", ")}</p>
                  <p>Stages: {thesis.target_stage.join(", ")}</p>
                  <p>Check size: {thesis.check_size_range}</p>
                  <p>Geo: {thesis.geography_preference}</p>
                  {thesis.custom_note ? <p>Note: {thesis.custom_note}</p> : null}
                </>
              ) : (
                <p>Complete the onboarding flow to unlock thesis-fit scoring.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: Readonly<{
  label: string;
  children: React.ReactNode;
}>) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{label}</p>
      {children}
    </div>
  );
}
