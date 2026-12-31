"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { THESIS_SECTORS } from "@/lib/constants";

const COMPANY_STAGES = ["Pre-Seed", "Seed", "Series A", "Series B+"];

export function AddDealPanel() {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [founderName, setFounderName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [stage, setStage] = useState("Seed");
  const [sector, setSector] = useState(THESIS_SECTORS[0]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();

    if (!companyName.trim()) {
      toast.error("Company name is required.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName.trim(),
          founder_name: founderName.trim(),
          website_url: websiteUrl.trim(),
          stage,
          sector,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error ?? "Could not add deal.");
      }

      const payload = (await response.json()) as { id: string };
      toast.success("Deal added to inbox.");
      setCompanyName("");
      setFounderName("");
      setWebsiteUrl("");
      setExpanded(false);
      router.refresh();
      router.push(`/deals/${payload.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not add deal.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (!expanded) {
    return (
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">New opportunity</p>
            <p className="text-sm text-muted-foreground">
              Add a company to your inbox, upload a deck, and run diligence in
              the deal room.
            </p>
          </div>
          <Button onClick={() => setExpanded(true)} type="button">
            <Plus className="mr-2 size-4" />
            Add deal
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/25">
      <CardHeader>
        <CardTitle>Add a deal</CardTitle>
        <CardDescription>
          Capture a new opportunity, then upload a deck and run AI diligence in
          the deal room.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 lg:grid-cols-2" onSubmit={submit}>
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Company name</span>
            <Input
              disabled={loading}
              onChange={(event) => setCompanyName(event.target.value)}
              placeholder="Acme Robotics"
              required
              value={companyName}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Founder name</span>
            <Input
              disabled={loading}
              onChange={(event) => setFounderName(event.target.value)}
              placeholder="Jordan Lee"
              value={founderName}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Website</span>
            <Input
              disabled={loading}
              onChange={(event) => setWebsiteUrl(event.target.value)}
              placeholder="https://example.com"
              type="url"
              value={websiteUrl}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">Company stage</span>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              disabled={loading}
              onChange={(event) => setStage(event.target.value)}
              value={stage}
            >
              {COMPANY_STAGES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm lg:col-span-2">
            <span className="font-medium">Sector</span>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              disabled={loading}
              onChange={(event) => setSector(event.target.value)}
              value={sector}
            >
              {THESIS_SECTORS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-3 lg:col-span-2">
            <Button disabled={loading} type="submit">
              {loading ? "Adding…" : "Add to inbox"}
            </Button>
            <Button
              disabled={loading}
              onClick={() => setExpanded(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}