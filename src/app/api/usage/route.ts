import { NextResponse } from "next/server";

import { loadUsageCounter } from "@/lib/data";

export async function GET() {
  const usage = await loadUsageCounter();
  return NextResponse.json(usage);
}