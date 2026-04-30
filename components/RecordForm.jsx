"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Input from "./ui/Input";
import { PARTICIPANTS } from "../lib/participants";
import { resolveParticipantNameForUi } from "../lib/participantResolve";

const initial = {
  players: [],
  loser: "",
  item: "",
  amount: "",
  memo: "",
  date: new Date().toISOString().slice(0, 10),
};

export default function RecordForm({ draft, onSubmit }) {
  const [form, setForm] = useState(initial);
  const [step, setStep] = useState(1);
  const [playerInput, setPlayerInput] = useState("");
  const merged = useMemo(() => {
    if (!draft) return form;
    return {
      ...form,
      date: draft.date || form.date,
      players: draft.players?.length ? draft.players : form.players,
      loser: draft.loser || draft.payer || form.loser,
      item: draft.item || form.item,
      amount: draft.amount ? String(draft.amount) : form.amount,
      memo: draft.memo || form.memo,
    };
  }, [draft, form]);

  /** draft만 바뀌고 form.players는 빈 배열이면 칩 제거/추가가 깨지므로 동기화 */
  useEffect(() => {
    if (!draft) return;
    setForm({
      ...initial,
      date: draft.date || initial.date,
      players: Array.isArray(draft.players) ? [...draft.players] : [],
      loser: draft.loser || draft.payer || "",
      item: draft.item || "",
      amount: draft.amount != null && draft.amount !== "" ? String(draft.amount) : "",
      memo: draft.memo || "",
    });
    setStep(1);
  }, [draft]);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function addPlayer() {
    const resolved = resolveParticipantNameForUi(playerInput);
    if (!resolved) {
      alert("등록된 참가자 목록에서 선택해주세요. (예: 상우, 지원처럼 이름만 입력 가능)");
      return;
    }
    if (resolved === "__AMBIGUOUS__") {
      alert("같은 이름이 여러 명입니다. 성까지 포함해서 입력해주세요.");
      return;
    }
    if (merged.players.includes(resolved)) return;
    setForm((prev) => ({ ...prev, players: [...prev.players, resolved] }));
    setPlayerInput("");
  }

  function removePlayer(name) {
    setForm((prev) => ({
      ...prev,
      players: prev.players.filter((p) => p !== name),
      loser: prev.loser === name ? "" : prev.loser,
    }));
  }

  function handlePlayerInputKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addPlayer();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const amount = Number(merged.amount);
    if (!merged.date || merged.players.length < 2 || !merged.loser || amount <= 0 || !merged.item.trim()) {
      alert("참가자(2명+)/후원자/구매 항목/금액을 확인해주세요.");
      return;
    }
    if (!merged.players.includes(merged.loser)) {
      alert("후원자는 참가자 목록 안에 있어야 해요.");
      return;
    }
    const winner = merged.players.find((player) => player !== merged.loser) || merged.players[0];
    onSubmit({
      id: crypto.randomUUID(),
      date: merged.date,
      players: merged.players,
      winner,
      loser: merged.loser,
      payer: merged.loser,
      item: merged.item.trim(),
      amount,
      memo: merged.memo,
      createdAt: new Date().toISOString(),
    });
    setForm(initial);
    setStep(1);
  }

  return (
    <Card decoration="tack">
      <h2 className="section-title">내기 추가 단계 입력</h2>
      <p className="muted">1) 참가자 선정 → 2) 후원자 선정 → 3) 구매 항목/금액 입력</p>
      <form className="step-form" onSubmit={handleSubmit}>
        {step === 1 ? (
          <section className="step-panel">
            <h3 className="step-title">1. 참가자 선정</h3>
            <div className="row">
              <input
                className="input"
                value={playerInput}
                list="participants-list"
                onChange={(e) => setPlayerInput(e.target.value)}
                onKeyDown={handlePlayerInputKeyDown}
                placeholder="이름 입력 후 추가"
              />
              <Button type="button" onClick={addPlayer}>
                참가자 추가
              </Button>
            </div>
            <datalist id="participants-list">
              {PARTICIPANTS.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            <div className="chips">
              {merged.players.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="chip"
                  onClick={() => removePlayer(name)}
                  title="클릭하면 제거"
                >
                  {name} x
                </button>
              ))}
            </div>
            <Button type="button" disabled={merged.players.length < 2} onClick={() => setStep(2)}>
              다음 단계
            </Button>
          </section>
        ) : null}

        {step === 2 ? (
          <section className="step-panel">
            <h3 className="step-title">2. 후원자 선정</h3>
            <p className="muted">아래에서 후원자를 선택하세요.</p>
            <div className="loser-grid">
              {merged.players.map((name) => {
                const isSelected = merged.loser === name;
                return (
                  <button
                    key={name}
                    type="button"
                    className={`loser-card ${isSelected ? "is-selected" : ""}`}
                    onClick={() => setField("loser", name)}
                  >
                    {isSelected ? <span className="selected-mark">✓</span> : null}
                    {name}
                  </button>
                );
              })}
            </div>
            <div className="step-actions">
              <Button type="button" variant="secondary" onClick={() => setStep(1)}>
                이전
              </Button>
              <Button type="button" disabled={!merged.loser} onClick={() => setStep(3)}>
                다음 단계
              </Button>
            </div>
          </section>
        ) : null}

        {step === 3 ? (
          <section className="step-panel">
            <h3 className="step-title">3. 뭐 샀는지 + 금액</h3>
            <div className="form-grid">
              <Input
                label="날짜"
                type="date"
                value={merged.date}
                onChange={(e) => setField("date", e.target.value)}
              />
              <Input
                label="구매 항목"
                value={merged.item}
                onChange={(e) => setField("item", e.target.value)}
                placeholder="예: 투게더, 메로나 3개"
              />
              <Input
                label="금액(원)"
                type="number"
                min="1"
                value={merged.amount}
                onChange={(e) => setField("amount", e.target.value)}
              />
              <Input
                label="메모(선택)"
                value={merged.memo}
                onChange={(e) => setField("memo", e.target.value)}
              />
            </div>
            <div className="step-actions">
              <Button type="button" variant="secondary" onClick={() => setStep(2)}>
                이전
              </Button>
              <Button type="submit">내기 저장</Button>
            </div>
          </section>
        ) : null}
      </form>
    </Card>
  );
}
