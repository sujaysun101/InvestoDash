import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PIPELINE_STAGES } from "@/lib/constants";
import { Deal } from "@/lib/types";

export function PipelineSummary({ deals }: { deals: Deal[] }) {
  const analyzed = deals.filter((deal) => deal.analysis).length;
  const inbox = deals.filter((deal) => deal.status === "Inbox").length;
  const active = deals.filter(
    (deal) =>
      deal.status === "Reviewing" ||
      deal.status === "Exploring" ||
      deal.status === "Due Diligence",
  ).length;
  const invested = deals.filter((deal) => deal.status === "Invested").length;

  const stageCounts = PIPELINE_STAGES.map((stage) => ({
    stage,
    count: deals.filter((deal) => deal.status === stage).length,
  }));

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-4">
        <StatCard
          description="Total opportunities in your CRM"
          title="Deals in pipeline"
          value={String(deals.length)}
        />
        <StatCard
          description="Diligence reports generated"
          title="Analyzed"
          value={String(analyzed)}
        />
        <StatCard
          description="Awaiting first review"
          title="Inbox"
          value={String(inbox)}
        />
        <StatCard
          description="Reviewing through due diligence"
          title="Active diligence"
          value={String(active)}
        />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Stage distribution</CardTitle>
          <CardDescription>
            {invested} invested · drag cards on the board below to move deals
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {stageCounts.map(({ stage, count }) => (
            <Badge key={stage} variant={count > 0 ? "secondary" : "outline"}>
              {stage}: {count}
            </Badge>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  description,
  value,
}: {
  title: string;
  description: string;
  value: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{description}</CardDescription>
        <CardTitle className="text-3xl tabular-nums tracking-tight">
          {value}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
      </CardContent>
    </Card>
  );
}