import { cookies } from "next/headers";

import { DEMO_COOKIE_NAME, hasDemoCookie } from "@/lib/demo-auth";
import {
  applyMockOverrideToDeal,
  applyMockOverrides,
} from "@/lib/mock-deal-overrides";
import { mapDealRow } from "@/lib/deal-mapper";
import { mockDeals, mockThesis, mockUsage } from "@/lib/mock-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Deal, ThesisProfile, UsageCounter } from "@/lib/types";

const DEALS_WITH_RELATIONS_SELECT = `
  *,
  deal_analysis (*),
  deal_activity (id, title, note, timestamp),
  deal_files (id, file_name, storage_path, mime_type, created_at)
`;

function resolveUsage(
  usageData: { used: number; limit_count: number } | null,
): UsageCounter {
  if (usageData && "limit_count" in usageData) {
    return {
      used: usageData.used,
      limit: usageData.limit_count,
      remaining: Math.max(0, usageData.limit_count - usageData.used),
    };
  }
  return mockUsage;
}

export async function loadDashboardData(): Promise<{
  deals: Deal[];
  thesis: ThesisProfile | null;
  usage: UsageCounter;
}> {
  const cookieStore = cookies();
  if (hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value)) {
    return {
      deals: applyMockOverrides(mockDeals),
      thesis: mockThesis,
      usage: mockUsage,
    };
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return {
      deals: applyMockOverrides(mockDeals),
      thesis: mockThesis,
      usage: mockUsage,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { deals: [], thesis: null, usage: mockUsage };
  }

  const [{ data: dealsData }, { data: thesisData }, { data: usageData }] =
    await Promise.all([
      supabase
        .from("deals")
        .select(DEALS_WITH_RELATIONS_SELECT)
        .eq("user_id", user.id)
        .order("date_added", { ascending: false }),
      supabase.from("thesis").select("*").eq("user_id", user.id).maybeSingle(),
      supabase
        .from("usage_counters")
        .select("used, limit_count")
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);

  const usage = resolveUsage(usageData);
  const dealsList =
    dealsData != null
      ? dealsData.map((row) => mapDealRow(row, usage.remaining))
      : mockDeals;

  return {
    deals: applyMockOverrides(dealsList),
    thesis: (thesisData as ThesisProfile) ?? mockThesis,
    usage,
  };
}

export async function loadDealById(id: string) {
  const cookieStore = cookies();
  if (hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value)) {
    const deal = mockDeals.find((item) => item.id === id) ?? null;
    return deal ? applyMockOverrideToDeal(deal) : null;
  }

  const supabase = createServerSupabaseClient();

  if (!supabase) {
    const deal = mockDeals.find((item) => item.id === id) ?? null;
    return deal ? applyMockOverrideToDeal(deal) : null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [{ data }, { data: usageData }] = await Promise.all([
    supabase
      .from("deals")
      .select(DEALS_WITH_RELATIONS_SELECT)
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("usage_counters")
      .select("used, limit_count")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (!data) {
    return null;
  }

  const usage = resolveUsage(usageData);
  const deal = mapDealRow(data, usage.remaining);
  return applyMockOverrideToDeal(deal);
}
