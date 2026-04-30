"use client";

import { useState } from "react";
import Button from "./ui/Button";
import Card from "./ui/Card";
import { buildParsePrompt, fallbackParse } from "../lib/ai/parsePrompt";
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
        setHint("서버 오류로 규칙 기반으로 채웠어요.");
        return;
      }

      if (!data?.ok || !data.text) {
        const fb = fallbackParse(text);
        onDraft(fb);
        setQuestion(fb.followupQuestion || "");
        if (data?.error === "no_key") {
          setHint(data.message || "API 키가 없어 규칙 기반으로 채웠어요.");
        } else if (data?.error === "quota") {
          setHint("API 호출 한도에 걸렸어요. 잠시 후 다시 시도하거나 규칙 기반 결과를 확인해 주세요.");
        } else if (data?.error === "gemini_failed" || data?.error === "empty_response") {
          setHint(data.message ? `AI 오류: ${data.message}` : "AI 응답이 없어 규칙 기반으로 채웠어요.");
        } else {
          setHint("자연어 파싱에 실패해 규칙 기반으로 채웠어요.");
        }
        return;
      }

      const parsed = parseDraftJson(data.text);
      if (parsed.ok) {
        onDraft(parsed.draft);
        setQuestion(parsed.draft.followupQuestion || "");
        setHint("내기 추가 창이 열렸어요. 구매 항목 등을 확인한 뒤 저장하세요.");
      } else {
        const fb = fallbackParse(text);
        onDraft(fb);
        setQuestion(fb.followupQuestion || "");
        setHint("AI 출력 해석에 실패해서 기본 입력 도우미를 사용했어요.");
      }
    } catch (e) {
      console.warn(e);
      const fb = fallbackParse(text);
      onDraft(fb);
      setQuestion(fb.followupQuestion || "");
      setHint("연결 오류로 규칙 기반으로 채웠어요.");
    } finally {
      setLoading(false);
    }
  }

  const buttonLabel = loading ? "파싱중..." : "AI 파싱";

  const content = (
    <>
      <h2 className="section-title">AI 자연어 입력 ✨</h2>
      <div className={`row ${compact ? "row-compact" : ""}`}>
        <input
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="예: 오늘 A, B, C 했고 A가 이겼고 C가 4500원 냈어"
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
