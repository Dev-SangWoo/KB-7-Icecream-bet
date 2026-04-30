import { z } from "zod";
import { resolveNameList, resolveToRegisteredName } from "../participantResolve";

const draftSchema = z.object({
  date: z.string().nullable().optional(),
  players: z.array(z.string()).optional(),
  winner: z.string().nullable().optional(),
  loser: z.string().nullable().optional(),
  payer: z.string().nullable().optional(),
  item: z.string().nullable().optional(),
  amount: z.number().nullable().optional(),
  memo: z.string().nullable().optional(),
  missingFields: z.array(z.string()).optional(),
  followupQuestion: z.string().nullable().optional(),
});

/**
 * 모델 출력에서 JSON 문자열 부분만 추출합니다.
 */
export function extractJsonObjectText(raw) {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) return fence[1].trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
}

export function parseDraftJson(text) {
  const slice = extractJsonObjectText(text);
  if (!slice) return { ok: false, error: "empty" };
  try {
    const parsed = JSON.parse(slice);
    const result = draftSchema.safeParse(parsed);
    if (!result.success) return { ok: false, error: result.error.message };
    return { ok: true, draft: normalizeDraft(result.data) };
  } catch (e) {
    return { ok: false, error: String(e?.message || e) };
  }
}

function uniqueKeepOrder(list) {
  const seen = new Set();
  const out = [];
  for (const x of list) {
    if (seen.has(x)) continue;
    seen.add(x);
    out.push(x);
  }
  return out;
}

function normalizeDraft(data) {
  const players = uniqueKeepOrder(
    resolveNameList(Array.isArray(data.players) ? data.players : []),
  );
  const loserRaw = data.loser ?? data.payer ?? null;
  const payerRaw = data.payer ?? data.loser ?? null;
  const loser = loserRaw != null ? resolveToRegisteredName(loserRaw) ?? loserRaw : null;
  const payer = payerRaw != null ? resolveToRegisteredName(payerRaw) ?? payerRaw : loser;
  const winnerRaw = data.winner ?? null;
  const winner =
    winnerRaw != null ? resolveToRegisteredName(winnerRaw) ?? winnerRaw : null;
  return {
    date: data.date ?? null,
    players,
    winner,
    loser,
    payer,
    item: data.item ?? null,
    amount: typeof data.amount === "number" ? data.amount : null,
    memo: data.memo ?? null,
    missingFields: Array.isArray(data.missingFields) ? data.missingFields : [],
    followupQuestion: data.followupQuestion ?? null,
  };
}
