import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  DEMO_COOKIE_NAME,
  hasDemoCookie,
} from "@/lib/demo-auth";
import { getMockDealFile } from "@/lib/mock-deal-overrides";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: { id: string; fileId: string } },
) {
  const cookieStore = cookies();
  const isDemoSession = hasDemoCookie(
    cookieStore.get(DEMO_COOKIE_NAME)?.value,
  );
  const supabase = createServerSupabaseClient();

  if (isDemoSession || !supabase) {
    const file = getMockDealFile(params.id, params.fileId);
    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    return NextResponse.json({
      url: null,
      message: "Demo mode stores deck metadata only. Re-upload to parse again.",
      file_name: file.file_name,
    });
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

  const { data: fileRow } = await supabase
    .from("deal_files")
    .select("id, file_name, storage_path")
    .eq("id", params.fileId)
    .eq("deal_id", params.id)
    .maybeSingle();

  if (!fileRow) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const { data: signed, error } = await supabase.storage
    .from("pitch-decks")
    .createSignedUrl(fileRow.storage_path, 60 * 60);

  if (error || !signed?.signedUrl) {
    return NextResponse.json(
      { error: error?.message ?? "Could not create download URL" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    url: signed.signedUrl,
    file_name: fileRow.file_name,
  });
}