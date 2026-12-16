import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FolderSearch } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This deal or route does not exist in your InvestoDash workspace.",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <Card className="w-full max-w-lg">
        <CardHeader className="flex flex-col items-center text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10">
            <FolderSearch className="size-7 text-primary" />
          </div>
          <CardTitle className="text-2xl">Page not found</CardTitle>
          <CardDescription>
            This deal or route does not exist. Return to your pipeline or the
            marketing home page to keep reviewing.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/dashboard">
              <ArrowLeft />
              Back to pipeline
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">InvestoDash home</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}