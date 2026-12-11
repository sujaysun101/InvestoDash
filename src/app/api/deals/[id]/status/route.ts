import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { PIPELINE_STAGES } from "@/lib/constants";
import {
  DEMO_COOKIE_NAME,
  hasDemoCookie,
} from "@/lib/demo-auth";
import { setMockDealStatus } from "@/lib/mock-deal-overrides";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ActivityItem, PipelineStage } from "@/lib/types";

const statusSchema = z.object({
  status: z.enum(PIPELINE_STAGES as [PipelineStage, ...PipelineStage[]]),
});

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  const body = statusSchema.parse(await request.json());
  const cookieStore = cookies();
  const isDemoSession = hasDemoCookie(
    cookieStore.get(DEMO_COOKIE_NAME)?.value,
  );
  const supabase = createServerSupabaseClient();

  if (isDemoSession || !supabase) {
    const activity = setMockDealStatus(params.id, body.status);
    return NextResponse.json({
      status: body.status,
      ...(activity ? { activity } : {}),
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: existing } = await supabase
    .from("deals")
    .select("id, status")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  }

  const previousStatus = existing.status as PipelineStage;

  const { error: updateError } = await supabase
    .from("deals")
    .update({ status: body.status, updated_at: new Date().toISOString() })
    .eq("id", params.id)
    .eq("user_id", user.id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  let activity: ActivityItem | undefined;

  if (previousStatus !== body.status) {
    const { data: activityRow, error: activityError } = await supabase
      .from("deal_activity")
      .insert({
        deal_id: params.id,
        title: "Pipeline status updated",
        note: `Moved from ${previousStatus} to ${body.status}.`,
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
  }

  return NextResponse.json({
    status: body.status,
    ...(activity ? { activity } : {}),
  });
}