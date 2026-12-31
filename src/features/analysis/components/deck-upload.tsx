"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { parseDeckPdf } from "@/features/analysis/lib/deck-parser";
import { recordDealDeckUpload } from "@/features/deals/server/actions";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export function DeckUpload({
  dealId,
  onDeckParsed,
  onUploadRecorded,
}: {
  dealId: string;
  onDeckParsed: (text: string) => void;
  onUploadRecorded?: () => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const parsedText = await parseDeckPdf(file);
      onDeckParsed(parsedText);

      const filePath = `${dealId}/${Date.now()}-${file.name}`;
      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        const { error: storageError } = await supabase.storage
          .from("pitch-decks")
          .upload(filePath, file, {
            upsert: true,
          });

        if (storageError) {
          toast.error(
            "Deck parsed, but storage upload failed. Analysis can still run on this session.",
          );
          return;
        }
      }

      const recordResult = await recordDealDeckUpload(dealId, {
        storage_path: filePath,
        file_name: file.name,
        mime_type: file.type || "application/pdf",
      });

      if (!recordResult.ok) {
        toast.error(recordResult.error);
        return;
      }

      onUploadRecorded?.();
      toast.success("Deck uploaded and parsed.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not parse deck.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button asChild variant="outline">
        <label className="cursor-pointer">
          {uploading ? "Parsing deck..." : "Upload PDF deck"}
          <input
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
            type="file"
          />
        </label>
      </Button>
      <p className="text-sm text-muted-foreground">
        PDF extraction runs client-side with pdf.js before analysis.
      </p>
    </div>
  );
}
