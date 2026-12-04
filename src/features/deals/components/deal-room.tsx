"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Globe } from "lucide-react";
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
import { DeckDownloadButton } from "@/features/deals/components/deck-download-button";
import { RunAnalysisCard } from "@/features/analysis/components/run-analysis-button";
import {
  updateDealDetails,
  updateDealPipelineStatus,
} from "@/features/deals/server/actions";
import { PIPELINE_STAGES } from "@/lib/constants";
import { Deal, PipelineStage, ThesisProfile } from "@/lib/types";

export function DealRoom({
  deal,
  thesis,
}: {
  deal: Deal;
  thesis: ThesisProfile | null;
}) {
  const router = useRouter();
  const [isSavingStatus, startStatusTransition] = useTransition();
  const [isSavingDetails, startDetailsTransition] = useTransition();
  const [companyName, setCompanyName] = useState(deal.company_name);
  const [websiteUrl, setWebsiteUrl] = useState(deal.website_url);
  const [fundingStage, setFundingStage] = useState(deal.stage);
  const [sector, setSector] = useState(deal.sector);
  const [notes, setNotes] = useState(deal.notes_html);
  const [status, setStatus] = useState(deal.status);
  const [parsedDeckText, setParsedDeckText] = useState("");

  const detailsDirty =
    companyName !== deal.company_name ||
    websiteUrl !== deal.website_url ||
    fundingStage !== deal.stage ||
    sector !== deal.sector ||
    notes !== deal.notes_html;

  function handleStatusChange(nextStatus: PipelineStage) {
    if (nextStatus === status) {
      return;
    }

    const previousStatus = status;
    setStatus(nextStatus);

    startStatusTransition(async () => {
      const result = await updateDealPipelineStatus(
        deal.id,
        nextStatus,
        previousStatus,
      );

      if (!result.ok) {
        setStatus(previousStatus);
        toast.error(result.error);
        return;
      }

      toast.success(`Moved to ${nextStatus}`);
      router.refresh();
    });
  }

  function handleSaveDetails() {
    if (!detailsDirty) {
      return;
    }

    startDetailsTransition(async () => {
      const result = await updateDealDetails(deal.id, {
        company_name: companyName,
        website_url: websiteUrl,
        stage: fundingStage,
        sector,
        notes_html: notes,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success("Deal details saved");
      router.refresh();
    });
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
              {fundingStage} · Added {deal.date_added}
            </p>
          </div>
        </div>
        <Button asChild variant="outline">
          <a href={websiteUrl || deal.website_url} rel="noreferrer" target="_blank">
            <Globe />
            Visit website
          </a>
        </Button>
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
                    disabled={isSavingDetails}
                    onChange={(event) => setCompanyName(event.target.value)}
                    value={companyName}
                  />
                </Field>
                <Field label="Website URL">
                  <Input
                    disabled={isSavingDetails}
                    onChange={(event) => setWebsiteUrl(event.target.value)}
                    value={websiteUrl}
                  />
                </Field>
                <Field label="Stage">
                  <Input
                    disabled={isSavingDetails}
                    onChange={(event) => setFundingStage(event.target.value)}
                    value={fundingStage}
                  />
                </Field>
                <Field label="Sector">
                  <Input
                    disabled={isSavingDetails}
                    onChange={(event) => setSector(event.target.value)}
                    value={sector}
                  />
                </Field>
              </div>

              <Field label="Pipeline status">
                <div className="flex flex-wrap gap-3">
                  {PIPELINE_STAGES.map((stage) => (
                    <Button
                      key={stage}
                      disabled={isSavingStatus}
                      onClick={() => handleStatusChange(stage)}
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
                  disabled={isSavingDetails}
                  onChange={(event) => setNotes(event.target.value)}
                  value={notes}
                />
              </Field>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  disabled={!detailsDirty || isSavingDetails || isSavingStatus}
                  onClick={handleSaveDetails}
                  type="button"
                >
                  {isSavingDetails ? "Saving…" : "Save deal details"}
                </Button>
                {detailsDirty ? (
                  <p className="text-sm text-muted-foreground">
                    Unsaved changes
                  </p>
                ) : null}
              </div>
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
                onUploadRecorded={() => router.refresh()}
              />
              {deal.deck_files[0] ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <p className="text-sm text-muted-foreground">
                    Latest on file:{" "}
                    <span className="text-foreground">
                      {deal.deck_files[0].file_name}
                    </span>
                  </p>
                  <DeckDownloadButton dealId={deal.id} file={deal.deck_files[0]} />
                </div>
              ) : null}
              {parsedDeckText ? (
                <div className="rounded-2xl border border-border/60 bg-secondary/30 p-4 text-sm text-muted-foreground">
                  {parsedDeckText.slice(0, 320)}...
                </div>
              ) : null}
            </CardContent>
          </Card>

          <RunAnalysisCard
            deal={deal}
            initialAnalysis={deal.analysis}
            parsedDeckText={parsedDeckText}
            thesis={thesis}
            usageRemaining={deal.usage_remaining}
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
              {deal.activity.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No activity yet. Upload a deck, run analysis, or update pipeline
                  status to build the timeline.
                </p>
              ) : null}
              {deal.activity.map((item) => (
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
