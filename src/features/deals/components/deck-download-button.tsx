"use client";

import { useTransition } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { getDealDeckDownloadUrl } from "@/features/deals/server/actions";
import { DealFile } from "@/lib/types";

export function DeckDownloadButton({
  dealId,
  file,
}: {
  dealId: string;
  file: DealFile;
}) {
  const [pending, startTransition] = useTransition();

  function handleDownload() {
    startTransition(async () => {
      const result = await getDealDeckDownloadUrl(dealId, file.storage_path);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      window.open(result.url, "_blank", "noopener,noreferrer");
    });
  }

  return (
    <Button
      disabled={pending}
      onClick={handleDownload}
      type="button"
      variant="outline"
    >
      <Download />
      {pending ? "Preparing…" : `Download ${file.file_name}`}
    </Button>
  );
}