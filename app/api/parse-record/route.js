import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { buildParsePrompt, shiftDate } from "../../../lib/ai/parsePrompt";

export const runtime = "nodejs";

const DEFAULT_MODEL = "gemini-2.5-flash-lite";

function getModelId() {
  return process.env.GEMINI_MODEL_ID?.trim() || DEFAULT_MODEL;
}

/**
 * POST { input: string, players?: string[] }
 * → { ok: true, text: string } | { ok: false, error: string, message?: string }
 */
export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error: "no_key",
        message: "서버에 GEMINI_API_KEY가 없습니다. .env.local에 키를 넣거나 규칙 기반만 사용됩니다.",
      },
      { status: 200 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const input = String(body.input ?? "").trim();
  const players = Array.isArray(body.players) ? body.players.map(String) : [];

  if (!input) {
    return NextResponse.json({ ok: false, error: "empty_input" }, { status: 400 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const prompt = buildParsePrompt(input, {
    players,
    today,
    yesterday: shiftDate(today, -1),
    twoDaysAgo: shiftDate(today, -2),
  });
  const modelId = getModelId();

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelId,
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1024,
        responseMimeType: "application/json",
      },
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    if (!text?.trim()) {
      return NextResponse.json(
        { ok: false, error: "empty_response", message: "모델 응답이 비었습니다." },
        { status: 200 },
      );
    }
    return NextResponse.json({ ok: true, text: text.trim() });
  } catch (err) {
    console.error("[parse-record]", modelId, err);
    const msg = err?.message || String(err);
    const isQuota =
      /429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(msg) || err?.status === 429;
    return NextResponse.json(
      {
        ok: false,
        error: isQuota ? "quota" : "gemini_failed",
        message: msg,
      },
      { status: 200 },
    );
  }
}
