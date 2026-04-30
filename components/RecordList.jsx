"use client";

import { useState } from "react";
import Card from "./ui/Card";
import Button from "./ui/Button";
import { formatKrw, joinPlayers } from "../lib/design/styles";

export default function RecordList({
  records,
  query,
  setQuery,
  selectedPlayer,
  setSelectedPlayer,
  onDelete,
  title = "기록 목록 🎯",
  showControls = true,
  maxItems,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const players = [...new Set(records.flatMap((r) => r.players))];
  const activeQuery = showControls ? query : "";
  const activeSelectedPlayer = showControls ? selectedPlayer : "";

  function handleDelete(id) {
    setConfirmDeleteId(id);
  }

  function confirmDelete() {
    if (!confirmDeleteId) return;
    onDelete(confirmDeleteId);
    setConfirmDeleteId(null);
  }

  function handleQueryChange(value) {
    setQuery(value);
    // 검색어를 직접 바꿨을 때 select 값과 다르면 충돌 방지를 위해 select 해제
    if (activeSelectedPlayer && value.trim() !== activeSelectedPlayer) {
      setSelectedPlayer("");
    }
  }

  function handlePlayerChange(value) {
    setSelectedPlayer(value);
    // select에서 고른 참가자를 검색 입력창에도 반영
    if (value) {
      setQuery(value);
      return;
    }
    // select 해제 시 검색어가 기존 선택값이었다면 같이 비워 충돌 방지
    if (query === selectedPlayer) {
      setQuery("");
    }
  }

  const filtered = records.filter((r) => {
    const hitQuery =
      !activeQuery ||
      [r.winner, r.loser, r.payer, r.item, r.memo, ...r.players]
        .join(" ")
        .toLowerCase()
        .includes(activeQuery.toLowerCase());
    const hitPlayer = !activeSelectedPlayer || r.players.includes(activeSelectedPlayer);
    return hitQuery && hitPlayer;
  });
  const visibleRecords = typeof maxItems === "number" ? filtered.slice(0, maxItems) : filtered;

  return (
    <Card decoration="tape">
      <h2 className="section-title">{title}</h2>
      {showControls ? (
        <div className="row">
          <input
            className="input"
            placeholder="검색"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
          />
          <select
            className="input"
            value={selectedPlayer}
            onChange={(e) => handlePlayerChange(e.target.value)}
          >
            <option value="">전체 참가자</option>
            {players.map((player) => (
              <option key={player} value={player}>
                {player}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div className="list">
        {visibleRecords.map((record) => (
          <article key={record.id} className="list-item">
            <div>
              <p className="record-date">{record.date}</p>
              <p className="muted">
                {joinPlayers(record.players)} ({record.players?.length || 0}명)
              </p>
              <div className="meta-row">
                <span className="meta-pill">
                  후원자: <span className="sponsor-name">{record.loser || record.payer}</span>
                </span>
                <span className="meta-pill">
                  구매: <span className="meta-value">{record.item || "아이스크림"}</span>
                </span>
                <span className="meta-pill">
                  금액: <span className="meta-value">{formatKrw(record.amount)}</span>
                </span>
              </div>
              {record.memo ? <p className="muted">{record.memo}</p> : null}
            </div>
            <Button variant="secondary" onClick={() => handleDelete(record.id)}>
              삭제
            </Button>
          </article>
        ))}
        {visibleRecords.length === 0 ? <p className="muted">기록이 없어요.</p> : null}
      </div>

      {confirmDeleteId ? (
        <div className="confirm-overlay" role="dialog" aria-modal="true" aria-label="삭제 확인">
          <div className="confirm-panel">
            <p className="section-title">기록 삭제 확인</p>
            <p className="muted">정말 이 기록을 삭제할까요?</p>
            <div className="confirm-actions">
              <Button onClick={confirmDelete}>삭제</Button>
              <Button variant="secondary" onClick={() => setConfirmDeleteId(null)}>
                취소
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
