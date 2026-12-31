import type { Metadata } from "next";
import { redirect } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ThesisOnboardingForm } from "@/features/auth/components/thesis-onboarding-form";
import { requireUser } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { THESIS_SECTORS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Investment thesis",
  description:
    "Define sectors, stage, check size, and geography so every diligence report includes thesis-fit scoring.",
};

export default async function OnboardingPage() {
  const user = await requireUser();

  if (!user) {
    redirect("/login");
  }

  const supabase = createServerSupabaseClient();

  if (supabase) {
    const { data: existingThesis } = await supabase
      .from("thesis")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingThesis) {
      redirect("/dashboard");
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center px-6 py-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-3xl">Complete your investment thesis</CardTitle>
          <CardDescription>
            This profile shapes thesis-fit scoring for every new deal.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ThesisOnboardingForm sectors={THESIS_SECTORS} />
        </CardContent>
      </Card>
    </main>
  );
}
