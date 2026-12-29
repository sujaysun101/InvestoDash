import { cookies } from "next/headers";

import { DEMO_COOKIE_NAME, hasDemoCookie } from "@/lib/demo-auth";
import { dealRelationsSelect, mapDealRow } from "@/lib/deal-mappers";
import { applyMockOverridesToDeal } from "@/lib/mock-deal-overrides";
import { mockDeals, mockThesis } from "@/lib/mock-data";
import { getMockUsage } from "@/lib/mock-usage";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Deal, ThesisProfile, UsageCounter } from "@/lib/types";

function withMockOverrides(deals: Deal[]) {
  return deals.map((deal) => applyMockOverridesToDeal(deal));
}

export function usageFromRow(
  usageData: { used: number; limit_count: number } | null | undefined,
) {
  if (!usageData) {
    return getMockUsage();
  }

  const limit = usageData.limit_count as number;
  const used = usageData.used as number;

  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

export async function loadDashboardData(): Promise<{
  deals: Deal[];
  thesis: ThesisProfile | null;
  usage: UsageCounter;
}> {
  const cookieStore = cookies();
  if (hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value)) {
    const usage = getMockUsage();
    return {
      deals: withMockOverrides(mockDeals),
      thesis: mockThesis,
      usage,
    };
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    const usage = getMockUsage();
    return {
      deals: withMockOverrides(mockDeals),
      thesis: mockThesis,
      usage,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { deals: [], thesis: null, usage: getMockUsage() };
  }

  const [{ data: dealsData }, { data: thesisData }, { data: usageData }] =
    await Promise.all([
      supabase
        .from("deals")
        .select(dealRelationsSelect)
        .eq("user_id", user.id)
        .order("date_added", { ascending: false }),
      supabase.from("thesis").select("*").eq("user_id", user.id).maybeSingle(),
      supabase
        .from("usage_counters")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);

  const usage = usageFromRow(usageData);

  return {
    deals: dealsData
      ? dealsData.map((row) => mapDealRow(row, usage.remaining))
      : [],
    thesis: (thesisData as ThesisProfile) ?? null,
    usage,
  };
}

export async function loadDealById(id: string) {
  const cookieStore = cookies();
  if (hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value)) {
    const deal = mockDeals.find((item) => item.id === id) ?? null;
    return deal ? applyMockOverridesToDeal(deal) : null;
  }

  const supabase = createServerSupabaseClient();

  if (!supabase) {
    const deal = mockDeals.find((item) => item.id === id) ?? null;
    return deal ? applyMockOverridesToDeal(deal) : null;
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
      .select(dealRelationsSelect)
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

  const usage = usageFromRow(usageData);
  return mapDealRow(data, usage.remaining);
}

export async function loadUsageCounter(): Promise<UsageCounter> {
  const cookieStore = cookies();
  if (hasDemoCookie(cookieStore.get(DEMO_COOKIE_NAME)?.value)) {
    return getMockUsage();
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return getMockUsage();
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return getMockUsage();
  }

  const { data: usageData } = await supabase
    .from("usage_counters")
    .select("used, limit_count")
    .eq("user_id", user.id)
    .maybeSingle();

  return usageFromRow(usageData);
}
