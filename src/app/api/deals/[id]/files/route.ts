import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import {
  DEMO_COOKIE_NAME,
  hasDemoCookie,
} from "@/lib/demo-auth";
import {
  addMockDealActivity,
  addMockDealFile,
} from "@/lib/mock-deal-overrides";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ActivityItem, DealFile } from "@/lib/types";

const fileSchema = z.object({
  storagePath: z.string().min(1),
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const body = fileSchema.parse(await request.json());
  const cookieStore = cookies();
  const isDemoSession = hasDemoCookie(
    cookieStore.get(DEMO_COOKIE_NAME)?.value,
  );
  const supabase = createServerSupabaseClient();

  if (isDemoSession || !supabase) {
    const file: DealFile = {
      id: `mock-file-${Date.now()}`,
      file_name: body.fileName,
      mime_type: body.mimeType,
      storage_path: body.storagePath,
      created_at: new Date().toLocaleString(),
    };
    addMockDealFile(params.id, file);
    const activity: ActivityItem = {
      id: `mock-activity-${Date.now()}`,
      title: "Pitch deck uploaded",
      note: `${body.fileName} stored in deal files.`,
      timestamp: new Date().toLocaleString(),
    };
    addMockDealActivity(params.id, activity);
    return NextResponse.json({ file, activity });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: deal } = await supabase
    .from("deals")
    .select("id")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!deal) {
    return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  }

  const { data, error } = await supabase
    .from("deal_files")
    .insert({
      deal_id: params.id,
      storage_path: body.storagePath,
      file_name: body.fileName,
      mime_type: body.mimeType,
    })
    .select("id, file_name, mime_type, storage_path, created_at")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Could not save file metadata" },
      { status: 500 },
    );
  }

  const file: DealFile = {
    id: data.id,
    file_name: data.file_name,
    mime_type: data.mime_type,
    storage_path: data.storage_path,
    created_at: new Date(data.created_at).toLocaleString(),
  };

  const { data: activityRow, error: activityError } = await supabase
    .from("deal_activity")
    .insert({
      deal_id: params.id,
      title: "Pitch deck uploaded",
      note: `${body.fileName} stored in deal files.`,
    })
    .select("id, title, note, timestamp")
    .single();

  if (activityError || !activityRow) {
    return NextResponse.json({ file });
  }

  const activity: ActivityItem = {
    id: activityRow.id,
    title: activityRow.title,
    note: activityRow.note,
    timestamp: new Date(activityRow.timestamp).toLocaleString(),
  };

  return NextResponse.json({ file, activity });
}