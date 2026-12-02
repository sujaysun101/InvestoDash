"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";

import { PIPELINE_STAGES } from "@/lib/constants";
import { DEMO_COOKIE_NAME, hasDemoCookie } from "@/lib/demo-auth";
import { setMockDealStatus } from "@/lib/mock-deal-overrides";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PipelineStage } from "@/lib/types";

const statusSchema = z.enum(
  PIPELINE_STAGES as [PipelineStage, ...PipelineStage[]],
);

export type UpdateDealStatusResult =
  | { ok: true }
  | { ok: false; error: string };

export async function updateDealPipelineStatus(
  dealId: string,
  nextStatus: PipelineStage,
  previousStatus: PipelineStage,
): Promise<UpdateDealStatusResult> {
  const parsed = statusSchema.safeParse(nextStatus);
  if (!parsed.success) {
    return { ok: false, error: "Invalid pipeline status." };
  }

  if (parsed.data === previousStatus) {
    return { ok: true };
  }

  const cookieStore = cookies();
  const isDemo = hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value);

  if (isDemo) {
    setMockDealStatus(dealId, parsed.data, previousStatus);
    revalidatePath("/dashboard");
    revalidatePath(`/deals/${dealId}`);
    return { ok: true };
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    setMockDealStatus(dealId, parsed.data, previousStatus);
    revalidatePath("/dashboard");
    revalidatePath(`/deals/${dealId}`);
    return { ok: true };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sign in to update pipeline status." };
  }

  const { error } = await supabase
    .from("deals")
    .update({
      status: parsed.data,
      updated_at: new Date().toISOString(),
    })
    .eq("id", dealId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: "Could not save pipeline status." };
  }

  await supabase.from("deal_activity").insert({
    deal_id: dealId,
    title: "Pipeline status updated",
    note: `Moved from ${previousStatus} to ${parsed.data}.`,
  });

  revalidatePath("/dashboard");
  revalidatePath(`/deals/${dealId}`);
  return { ok: true };
}