"use client";

import { useEffect, useMemo, useState } from "react";
import NaturalInputChat from "../components/NaturalInputChat";
import RecordForm from "../components/RecordForm";
import RecordList from "../components/RecordList";
import StatsDashboard from "../components/StatsDashboard";
import Button from "../components/ui/Button";
import { loadRecords, saveRecords } from "../lib/storage";
import { PARTICIPANTS } from "../lib/participants";

export default function HomePage() {
  const [records, setRecords] = useState([]);
  const [draft, setDraft] = useState(null);
  const [query, setQuery] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setRecords(loadRecords());
  }, []);

  useEffect(() => {
    saveRecords(records);
  }, [records]);

  const players = useMemo(
    () => [...new Set([...PARTICIPANTS, ...records.flatMap((r) => r.players || [])])],
    [records],
  );

  function addRecord(record) {
    setRecords((prev) => [record, ...prev]);
    setIsModalOpen(false);
    setDraft(null);
  }

  function deleteRecord(id) {
    setRecords((prev) => prev.filter((record) => record.id !== id));
  }

  /** AI 파싱 결과는 모달 안 RecordForm에만 보이므로, draft가 채워지면 내기 추가 창을 연다 */
  function handleDraftFromAi(nextDraft) {
    setDraft(nextDraft);
    setIsModalOpen(true);
  }

  return (
    <main className="page pattern-global">
      <header className="hero-card">
        <div className="kicker-row">
          <p className="hero-kicker">icecream battle log ⚡</p>
          <Button onClick={() => setIsModalOpen(true)}>내기 추가</Button>
        </div>
        <div className="title-row">
          <h1>이길떄까지 가위바위보</h1>
        </div>
        <NaturalInputChat compact existingPlayers={players} onDraft={handleDraftFromAi} />
      </header>

      <RecordList
        records={records}
        query={query}
        setQuery={setQuery}
        selectedPlayer={selectedPlayer}
        setSelectedPlayer={setSelectedPlayer}
        onDelete={deleteRecord}
        title="최근 내기 전적 🔥"
        showControls={false}
        maxItems={5}
      />
      <StatsDashboard records={records} />
      <RecordList
        records={records}
        query={query}
        setQuery={setQuery}
        selectedPlayer={selectedPlayer}
        setSelectedPlayer={setSelectedPlayer}
        onDelete={deleteRecord}
      />

      {isModalOpen ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="내기 추가">
          <div className="modal-panel">
            <div className="modal-header">
              <h2 className="section-title">내기 추가 🎲</h2>
            </div>
            <RecordForm draft={draft} onSubmit={addRecord} />
            <Button className="modal-close-full" variant="secondary" onClick={() => setIsModalOpen(false)}>
              닫기
            </Button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
