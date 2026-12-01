import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { IntegerAceDb } from "@/lib/integer-ace/db";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code")?.trim();
  if (!code) return NextResponse.json({ error: "A sync code is required" }, { status: 400 });
  const supabase = await createClient();
  const db = supabase as unknown as IntegerAceDb;
  const { data, error } = await db.rpc("get_integer_ace_release", { sync_code: code });
  if (error || !data) return NextResponse.json({ error: "Invalid or revoked sync code" }, { status: 404 });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
