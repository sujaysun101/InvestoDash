import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { DEMO_COOKIE_NAME, hasDemoCookie } from "@/lib/demo-auth";
import { usageFromRow } from "@/lib/data";
import { createMockDeal } from "@/lib/mock-deal-overrides";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ActivityItem } from "@/lib/types";

const createSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  founder_name: z.string().optional().default(""),
  website_url: z.string().optional().default(""),
  stage: z.string().min(1, "Stage is required"),
  sector: z.string().min(1, "Sector is required"),
});

export async function POST(request: Request) {
  const body = createSchema.parse(await request.json());
  const cookieStore = cookies();
  const isDemoSession = hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value);
  const supabase = createServerSupabaseClient();

  if (isDemoSession || !supabase) {
    const deal = createMockDeal(body);
    return NextResponse.json({
      id: deal.id,
      activity: deal.activity[0],
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: usageData } = await supabase
    .from("usage_counters")
    .select("used, limit_count")
    .eq("user_id", user.id)
    .maybeSingle();

  const usage = usageFromRow(usageData);

  const { data: inserted, error: insertError } = await supabase
    .from("deals")
    .insert({
      user_id: user.id,
      company_name: body.company_name,
      founder_name: body.founder_name ?? "",
      website_url: body.website_url ?? "",
      stage: body.stage,
      sector: body.sector,
      status: "Inbox",
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    return NextResponse.json(
      { error: insertError?.message ?? "Could not create deal" },
      { status: 500 },
    );
  }

  let activity: ActivityItem | undefined;

  const { data: activityRow, error: activityError } = await supabase
    .from("deal_activity")
    .insert({
      deal_id: inserted.id,
      title: "Deal added to pipeline",
      note: `${body.company_name} was added to your inbox.`,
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
    id: inserted.id,
    usage_remaining: usage.remaining,
    ...(activity ? { activity } : {}),
  });
}