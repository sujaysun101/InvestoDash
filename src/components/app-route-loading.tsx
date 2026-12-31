import { Card, CardContent, CardHeader } from "@/components/ui/card";

function SkeletonBar({
  className,
}: Readonly<{
  className?: string;
}>) {
  return (
    <div
      className={`animate-pulse rounded-md bg-secondary/60 ${className ?? ""}`}
    />
  );
}

function SidebarSkeleton() {
  return (
    <aside className="border-b border-border/70 bg-panel px-6 py-8 lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col gap-8">
        <div className="flex flex-col gap-3">
          <SkeletonBar className="h-3 w-24" />
          <SkeletonBar className="h-8 w-32" />
          <SkeletonBar className="mt-2 h-4 w-full max-w-[200px]" />
        </div>
        <nav className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonBar key={index} className="h-10 w-full rounded-md" />
          ))}
        </nav>
        <SkeletonBar className="h-10 w-full rounded-2xl" />
        <SkeletonBar className="h-16 w-full rounded-2xl" />
        <Card>
          <CardContent className="pt-6">
            <SkeletonBar className="h-4 w-28" />
            <SkeletonBar className="mt-4 h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}

function MainSkeleton({
  variant,
}: Readonly<{
  variant: "pipeline" | "compare" | "deal";
}>) {
  if (variant === "compare") {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <SkeletonBar className="h-3 w-28" />
          <SkeletonBar className="h-10 w-80 max-w-full" />
        </div>
        <SkeletonBar className="h-12 w-full max-w-xl" />
        <SkeletonBar className="h-72 w-full rounded-2xl" />
        <SkeletonBar className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (variant === "deal") {
    return (
      <div className="flex flex-col gap-8">
        <SkeletonBar className="h-10 w-36" />
        <SkeletonBar className="h-12 w-96 max-w-full" />
        <div className="grid gap-6 xl:grid-cols-2">
          <SkeletonBar className="h-[480px] w-full rounded-2xl" />
          <SkeletonBar className="h-[480px] w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <SkeletonBar className="h-3 w-24" />
        <SkeletonBar className="h-10 w-96 max-w-full" />
      </div>
      <Card>
        <CardHeader>
          <SkeletonBar className="h-5 w-40" />
        </CardHeader>
        <CardContent>
          <SkeletonBar className="h-10 w-32" />
        </CardContent>
      </Card>
      <div className="grid gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <SkeletonBar className="h-10 w-16" />
              <SkeletonBar className="mt-4 h-4 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonBar key={index} className="min-h-[520px] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function AppRouteLoading({
  variant = "pipeline",
}: Readonly<{
  variant?: "pipeline" | "compare" | "deal";
}>) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen max-w-[1600px] grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <SidebarSkeleton />
        <main className="px-6 py-8 lg:px-10">
          <MainSkeleton variant={variant} />
        </main>
      </div>
    </div>
  );
}