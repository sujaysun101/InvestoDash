"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { parseDeck } from "@/features/analysis/lib/deck-parser";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { ActivityItem, DealFile } from "@/lib/types";

const DECK_ACCEPT =
  "application/pdf,.pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,.pptx";

export function DeckUpload({
  dealId,
  onDeckParsed,
  onFileRegistered,
}: {
  dealId: string;
  onDeckParsed: (text: string) => void;
  onFileRegistered?: (payload: {
    file: DealFile;
    activity: ActivityItem | null;
  }) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const parsedText = await parseDeck(file);
      onDeckParsed(parsedText);

      const storagePath = `${dealId}/${Date.now()}-${file.name}`;
      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        await supabase.storage.from("pitch-decks").upload(storagePath, file, {
          upsert: true,
        });
      }

      const mimeType =
        file.type ||
        (file.name.toLowerCase().endsWith(".pptx")
          ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
          : "application/pdf");

      const metadataResponse = await fetch(`/api/deals/${dealId}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storagePath,
          fileName: file.name,
          mimeType,
        }),
      });

      if (!metadataResponse.ok) {
        throw new Error("Could not save deck metadata");
      }

      const { file: savedFile, activity } = (await metadataResponse.json()) as {
        file: DealFile;
        activity?: ActivityItem;
      };
      onFileRegistered?.({ file: savedFile, activity: activity ?? null });

      toast.success("Deck uploaded and parsed.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not parse deck.",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button asChild variant="outline">
        <label className="cursor-pointer">
          {uploading ? "Parsing deck..." : "Upload PDF or PPTX"}
          <input
            accept={DECK_ACCEPT}
            className="hidden"
            onChange={handleFileChange}
            type="file"
          />
        </label>
      </Button>
      <p className="text-sm text-muted-foreground">
        PDF and PPTX only (legacy .ppt not supported). Text is extracted
        client-side before analysis.
      </p>
    </div>
  );
}