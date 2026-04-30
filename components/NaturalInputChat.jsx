"use client";

import { useState } from "react";
import Button from "./ui/Button";
import Card from "./ui/Card";
import { fallbackParse, getRelativeDateFromText } from "../lib/ai/parsePrompt";
import { parseDraftJson } from "../lib/ai/parseModelOutput";

async function parseViaGeminiApi(input, players) {
  const res = await fetch("/api/parse-record", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input, players }),
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

export default function NaturalInputChat({ existingPlayers, onDraft, compact = false }) {
  const [input, setInput] = useState("");
  const [question, setQuestion] = useState("");
  const [hint, setHint] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitText(text) {
    setLoading(true);
    setHint("");
    try {
      const { res, data } = await parseViaGeminiApi(text, existingPlayers);

      if (!res.ok && res.status >= 500) {
        const fb = fallbackParse(text);
        onDraft(fb);
        setQuestion(fb.followupQuestion || "");
        setHint("SYSTEM: 서버 오류로 기본 분석을 실행했습니다.");
        return;
      }

      if (!data?.ok || !data.text) {
        const fb = fallbackParse(text);
        onDraft(fb);
        setQuestion(fb.followupQuestion || "");
        if (data?.error === "no_key") {
          setHint(data.message || "SYSTEM: API 키가 없어 기본 분석을 실행했습니다.");
        } else if (data?.error === "quota") {
          setHint("SYSTEM: 호출 한도에 도달했습니다. 잠시 후 다시 시도하세요.");
        } else if (data?.error === "gemini_failed" || data?.error === "empty_response") {
          setHint(data.message ? `SYSTEM ERROR: ${data.message}` : "SYSTEM: AI 응답이 비어 기본 분석을 실행했습니다.");
        } else {
          setHint("SYSTEM: 전투 로그 분석에 실패해 기본 분석을 실행했습니다.");
        }
        return;
      }

      const parsed = parseDraftJson(data.text);
      if (parsed.ok) {
        const relativeDate = getRelativeDateFromText(text);
        const draft = relativeDate ? { ...parsed.draft, date: relativeDate } : parsed.draft;
        onDraft(draft);
        setQuestion(draft.followupQuestion || "");
        setHint("SYSTEM: 전투 기록 창이 열렸습니다. 항목을 확인하고 저장하세요.");
      } else {
        const fb = fallbackParse(text);
        onDraft(fb);
        setQuestion(fb.followupQuestion || "");
        setHint("SYSTEM: 분석 결과 해석 실패. 기본 분석을 실행했습니다.");
      }
    } catch (e) {
      console.warn(e);
      const fb = fallbackParse(text);
      onDraft(fb);
      setQuestion(fb.followupQuestion || "");
      setHint("SYSTEM: 연결 오류. 기본 분석을 실행했습니다.");
    } finally {
      setLoading(false);
    }
  }

  const buttonLabel = loading ? "ANALYZING..." : "AUTO ANALYZE";

  const content = (
    <>
      <h2 className="section-title">COMMAND LOG</h2>
      <div className={`row ${compact ? "row-compact" : ""}`}>
        <input
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="예: 오늘 홍상우랑 이민호가 내기했고 홍상우가 4000원 냈어"
        />
        <Button disabled={loading || !input.trim()} onClick={() => submitText(input)}>
          {buttonLabel}
        </Button>
      </div>
      {hint ? <p className="muted ai-hint">{hint}</p> : null}
      {question ? <p className="followup">🤖 {question}</p> : null}
    </>
  );

  if (compact) {
    return <section className="mini-ai">{content}</section>;
  }

  return <Card decoration="tape">{content}</Card>;
}
