import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import {
  DEMO_COOKIE_NAME,
  hasDemoCookie,
} from "@/lib/demo-auth";
import { setMockDealFields } from "@/lib/mock-deal-overrides";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ActivityItem } from "@/lib/types";

const patchSchema = z
  .object({
    company_name: z.string().min(1).optional(),
    founder_name: z.string().optional(),
    website_url: z.string().optional(),
    stage: z.string().min(1).optional(),
    sector: z.string().min(1).optional(),
    notes_html: z.string().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  const body = patchSchema.parse(await request.json());
  const cookieStore = cookies();
  const isDemoSession = hasDemoCookie(
    cookieStore.get(DEMO_COOKIE_NAME)?.value,
  );
  const supabase = createServerSupabaseClient();

  if (isDemoSession || !supabase) {
    const activity = setMockDealFields(params.id, body);
    return NextResponse.json({ ok: true, activity });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: existing } = await supabase
    .from("deals")
    .select("id")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  }

  const { error: updateError } = await supabase
    .from("deals")
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq("id", params.id)
    .eq("user_id", user.id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  let activity: ActivityItem | undefined;

  const { data: activityRow, error: activityError } = await supabase
    .from("deal_activity")
    .insert({
      deal_id: params.id,
      title: "Deal details updated",
      note: "Company profile and notes were saved.",
    })
    .select("id, title, note, timestamp")
    .single();

  if (!activityError && activityRow) {
    activity = {
      id: activityRow.id,
      title: activityRow.title,
      note: activityRow.note,
      timestamp: new Date(activityRow.timestamp).toLocaleString(),
    };
  }

  return NextResponse.json({
    ok: true,
    ...(activity ? { activity } : {}),
  });
}