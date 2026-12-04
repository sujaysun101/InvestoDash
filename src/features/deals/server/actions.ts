"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";

import { PIPELINE_STAGES } from "@/lib/constants";
import { DEMO_COOKIE_NAME, hasDemoCookie } from "@/lib/demo-auth";
import {
  recordMockDealDeckUpload,
  setMockDealDetails,
  setMockDealStatus,
} from "@/lib/mock-deal-overrides";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PipelineStage } from "@/lib/types";

const statusSchema = z.enum(
  PIPELINE_STAGES as [PipelineStage, ...PipelineStage[]],
);

export type UpdateDealStatusResult =
  | { ok: true }
  | { ok: false; error: string };

const dealDetailsSchema = z.object({
  company_name: z.string().trim().min(1, "Company name is required.").max(200),
  website_url: z.string().trim().max(500),
  stage: z.string().trim().min(1, "Stage is required.").max(100),
  sector: z.string().trim().min(1, "Sector is required.").max(100),
  notes_html: z.string().max(50_000),
});

export type UpdateDealDetailsInput = z.infer<typeof dealDetailsSchema>;

export type UpdateDealDetailsResult =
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

export async function updateDealDetails(
  dealId: string,
  input: UpdateDealDetailsInput,
): Promise<UpdateDealDetailsResult> {
  const parsed = dealDetailsSchema.safeParse(input);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid deal details.";
    return { ok: false, error: message };
  }

  const cookieStore = cookies();
  const isDemo = hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value);

  if (isDemo) {
    setMockDealDetails(dealId, parsed.data);
    revalidatePath("/dashboard");
    revalidatePath(`/deals/${dealId}`);
    return { ok: true };
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    setMockDealDetails(dealId, parsed.data);
    revalidatePath("/dashboard");
    revalidatePath(`/deals/${dealId}`);
    return { ok: true };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sign in to save deal details." };
  }

  const { error } = await supabase
    .from("deals")
    .update({
      ...parsed.data,
      updated_at: new Date().toISOString(),
    })
    .eq("id", dealId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: "Could not save deal details." };
  }

  await supabase.from("deal_activity").insert({
    deal_id: dealId,
    title: "Deal details updated",
    note: "Company profile and notes were saved.",
  });

  revalidatePath("/dashboard");
  revalidatePath(`/deals/${dealId}`);
  return { ok: true };
}

const deckUploadSchema = z.object({
  storage_path: z.string().trim().min(1).max(500),
  file_name: z.string().trim().min(1).max(255),
  mime_type: z.string().trim().min(1).max(120),
});

export type RecordDealDeckUploadInput = z.infer<typeof deckUploadSchema>;

export type RecordDealDeckUploadResult =
  | { ok: true }
  | { ok: false; error: string };

export async function recordDealDeckUpload(
  dealId: string,
  input: RecordDealDeckUploadInput,
): Promise<RecordDealDeckUploadResult> {
  const parsed = deckUploadSchema.safeParse(input);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid deck metadata.";
    return { ok: false, error: message };
  }

  const createdAt = new Date().toISOString();
  const cookieStore = cookies();
  const isDemo = hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value);

  if (isDemo) {
    recordMockDealDeckUpload(dealId, {
      ...parsed.data,
      created_at: createdAt,
    });
    revalidatePath(`/deals/${dealId}`);
    return { ok: true };
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    recordMockDealDeckUpload(dealId, {
      ...parsed.data,
      created_at: createdAt,
    });
    revalidatePath(`/deals/${dealId}`);
    return { ok: true };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sign in to save deck metadata." };
  }

  const { error: fileError } = await supabase.from("deal_files").insert({
    deal_id: dealId,
    storage_path: parsed.data.storage_path,
    file_name: parsed.data.file_name,
    mime_type: parsed.data.mime_type,
  });

  if (fileError) {
    return { ok: false, error: "Could not save deck metadata." };
  }

  await supabase.from("deal_activity").insert({
    deal_id: dealId,
    title: "Pitch deck uploaded",
    note: `Stored ${parsed.data.file_name} for diligence.`,
  });

  revalidatePath(`/deals/${dealId}`);
  return { ok: true };
}

export type DealDeckDownloadResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

export async function getDealDeckDownloadUrl(
  dealId: string,
  storagePath: string,
): Promise<DealDeckDownloadResult> {
  const cookieStore = cookies();
  const isDemo = hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value);

  if (isDemo) {
    return {
      ok: false,
      error: "Signed deck downloads are not available in demo mode.",
    };
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error: "Storage is not configured for this environment.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Sign in to download stored decks." };
  }

  const { data: ownedDeal } = await supabase
    .from("deals")
    .select("id")
    .eq("id", dealId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!ownedDeal) {
    return { ok: false, error: "Deck file not found for this deal." };
  }

  const { data: fileRow, error: fileError } = await supabase
    .from("deal_files")
    .select("storage_path")
    .eq("deal_id", dealId)
    .eq("storage_path", storagePath)
    .maybeSingle();

  if (fileError || !fileRow) {
    return { ok: false, error: "Deck file not found for this deal." };
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from("pitch-decks")
    .createSignedUrl(fileRow.storage_path as string, 60 * 60);

  if (signedError || !signed?.signedUrl) {
    return { ok: false, error: "Could not create a download link." };
  }

  return { ok: true, url: signed.signedUrl };
}