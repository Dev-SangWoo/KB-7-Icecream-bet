import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "../../../lib/supabaseServer";

export const runtime = "nodejs";

const TABLE = "records";

function toDbRecord(record) {
  return {
    id: String(record.id),
    date: record.date || null,
    players: Array.isArray(record.players) ? record.players : [],
    winner: record.winner || null,
    loser: record.loser || null,
    payer: record.payer || record.loser || null,
    item: record.item || null,
    amount: Number(record.amount || 0),
    memo: record.memo || null,
    created_at: record.createdAt || record.created_at || new Date().toISOString(),
  };
}

function fromDbRecord(row) {
  return {
    id: row.id,
    date: row.date,
    players: Array.isArray(row.players) ? row.players : [],
    winner: row.winner,
    loser: row.loser,
    payer: row.payer,
    item: row.item,
    amount: Number(row.amount || 0),
    memo: row.memo || "",
    createdAt: row.created_at,
  };
}

function noConfigResponse() {
  return NextResponse.json(
    {
      ok: false,
      error: "supabase_not_configured",
      message: "SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY를 설정하면 DB 저장을 사용합니다.",
    },
    { status: 200 },
  );
}

export async function GET() {
  const supabase = getSupabaseServerClient();
  if (!supabase) return noConfigResponse();

  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[records:get]", error);
    return NextResponse.json(
      { ok: false, error: "records_load_failed", message: error.message },
      { status: 200 },
    );
  }

  return NextResponse.json({ ok: true, records: data.map(fromDbRecord) });
}

export async function POST(request) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return noConfigResponse();

  let record;
  try {
    record = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const row = toDbRecord(record);
  const { data, error } = await supabase.from(TABLE).insert(row).select("*").single();

  if (error) {
    console.error("[records:post]", error);
    return NextResponse.json(
      { ok: false, error: "record_save_failed", message: error.message },
      { status: 200 },
    );
  }

  return NextResponse.json({ ok: true, record: fromDbRecord(data) });
}

export async function DELETE(request) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return noConfigResponse();

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, error: "missing_id" }, { status: 400 });
  }

  const { error } = await supabase.from(TABLE).delete().eq("id", id);

  if (error) {
    console.error("[records:delete]", error);
    return NextResponse.json(
      { ok: false, error: "record_delete_failed", message: error.message },
      { status: 200 },
    );
  }

  return NextResponse.json({ ok: true, id });
}
