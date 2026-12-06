"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { parseDeckPdf } from "@/features/analysis/lib/deck-parser";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { DealFile } from "@/lib/types";

export function DeckUpload({
  dealId,
  onDeckParsed,
  onFileRegistered,
}: {
  dealId: string;
  onDeckParsed: (text: string) => void;
  onFileRegistered?: (file: DealFile) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const parsedText = await parseDeckPdf(file);
      onDeckParsed(parsedText);

      const storagePath = `${dealId}/${Date.now()}-${file.name}`;
      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        await supabase.storage.from("pitch-decks").upload(storagePath, file, {
          upsert: true,
        });
      }

      const metadataResponse = await fetch(`/api/deals/${dealId}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storagePath,
          fileName: file.name,
          mimeType: file.type || "application/pdf",
        }),
      });

      if (!metadataResponse.ok) {
        throw new Error("Could not save deck metadata");
      }

      const { file: savedFile } = (await metadataResponse.json()) as {
        file: DealFile;
      };
      onFileRegistered?.(savedFile);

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