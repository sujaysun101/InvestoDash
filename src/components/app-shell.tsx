import { UsageProvider } from "@/components/usage-context";
import { UsageQuotaCard } from "@/components/usage-quota-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AppShellNav } from "@/components/app-shell-nav";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { ThesisProfile, UsageCounter } from "@/lib/types";

export function AppShell({
  children,
  thesis,
  usage,
  userEmail,
  isDemoWorkspace,
}: Readonly<{
  children: React.ReactNode;
  thesis: ThesisProfile | null;
  usage: UsageCounter;
  userEmail: string | null;
  isDemoWorkspace?: boolean;
}>) {
  return (
    <UsageProvider initialUsage={usage}>
      <AppShellLayout
        isDemoWorkspace={isDemoWorkspace}
        thesis={thesis}
        userEmail={userEmail}
      >
        {children}
      </AppShellLayout>
    </UsageProvider>
  );
}

function AppShellLayout({
  children,
  thesis,
  userEmail,
  isDemoWorkspace,
}: Readonly<{
  children: React.ReactNode;
  thesis: ThesisProfile | null;
  userEmail: string | null;
  isDemoWorkspace?: boolean;
}>) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b border-border/70 bg-panel px-6 py-8 lg:border-b-0 lg:border-r">
          <div className="flex h-full flex-col gap-8">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs uppercase tracking-[0.35em] text-primary">
                  InvestoDash
                </p>
                {isDemoWorkspace ? (
                  <Badge className="text-[10px] uppercase tracking-wide" variant="outline">
                    Demo workspace
                  </Badge>
                ) : null}
              </div>
              <div>
                <h2 className="text-2xl font-semibold">Deal OS</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Persistent CRM plus AI diligence for angel investors.
                </p>
              </div>
            </div>

            <AppShellNav />
            <SignOutButton />

            {userEmail ? (
              <div className="rounded-2xl border border-border/70 bg-secondary/25 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                  Signed in
                </p>
                <p className="mt-2 truncate text-sm text-foreground">{userEmail}</p>
              </div>
            ) : null}

            <UsageQuotaCard />

            <Card>
              <CardContent className="flex flex-col gap-3 pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Thesis profile</span>
                  <Badge variant={thesis ? "secondary" : "outline"}>
                    {thesis ? "Active" : "Needs setup"}
                  </Badge>
                </div>
                {thesis ? (
                  <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                    <p>Sectors: {thesis.sectors.join(", ")}</p>
                    <p>
                      Stage: {thesis.target_stage.join(", ")} | Check:{" "}
                      {thesis.check_size_range}
                    </p>
                    <p>Geo: {thesis.geography_preference}</p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Collect thesis details right after first login to unlock fit
                    scoring.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </aside>

        <main className="px-6 py-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
