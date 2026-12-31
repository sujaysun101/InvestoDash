"use client";

import { Link2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { buildComparePathFromIds } from "@/features/deals/lib/compare-defaults";

export function CopyCompareLinkButton({ selectedIds }: { selectedIds: string[] }) {
  if (selectedIds.length < 2) {
    return null;
  }

  async function copyLink() {
    const path = buildComparePathFromIds(selectedIds);
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${path}`
        : path;

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Compare link copied to clipboard.");
    } catch {
      toast.error("Could not copy link. Try selecting the URL from the address bar.");
    }
  }

  return (
    <Button type="button" variant="outline" onClick={copyLink} className="gap-2">
      <Link2 className="h-4 w-4" aria-hidden />
      Copy share link
    </Button>
  );
}