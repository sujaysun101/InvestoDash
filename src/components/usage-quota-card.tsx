"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import { useUsage } from "@/components/usage-context";

export function UsageQuotaCard() {
  const { usage } = useUsage();

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="flex flex-col gap-3 pt-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Free analyses</span>
          <Badge variant={usage.remaining > 0 ? "secondary" : "destructive"}>
            {usage.used}/{usage.limit}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {usage.remaining > 0
            ? `${usage.remaining} analyses left before the paywall.`
            : "Free tier exhausted. Prompt the subscription modal on next run."}
        </p>
      </CardContent>
    </Card>
  );
}