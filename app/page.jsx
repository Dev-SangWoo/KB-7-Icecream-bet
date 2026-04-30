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
  const [storageNotice, setStorageNotice] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadDbRecords() {
      try {
        const res = await fetch("/api/records", { cache: "no-store" });
        const data = await res.json();
        if (ignore) return;

        if (data.ok && Array.isArray(data.records)) {
          setRecords(data.records);
          setStorageNotice("");
          return;
        }

        setRecords(loadRecords());
        setStorageNotice(data.message || "DB 설정 전이라 브라우저 임시 저장소를 사용합니다.");
      } catch (e) {
        console.warn(e);
        if (!ignore) {
          setRecords(loadRecords());
          setStorageNotice("DB 연결 실패로 브라우저 임시 저장소를 사용합니다.");
        }
      }
    }
    loadDbRecords();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (storageNotice) saveRecords(records);
  }, [records, storageNotice]);

  const players = useMemo(
    () => [...new Set([...PARTICIPANTS, ...records.flatMap((r) => r.players || [])])],
    [records],
  );

  async function addRecord(record) {
    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      const data = await res.json();
      if (data.ok && data.record) {
        setRecords((prev) => [data.record, ...prev]);
        setStorageNotice("");
      } else {
        setRecords((prev) => [record, ...prev]);
        setStorageNotice(data.message || "DB 저장 실패로 브라우저 임시 저장소에 저장했습니다.");
      }
    } catch (e) {
      console.warn(e);
      setRecords((prev) => [record, ...prev]);
      setStorageNotice("DB 저장 실패로 브라우저 임시 저장소에 저장했습니다.");
    }
    setIsModalOpen(false);
    setDraft(null);
  }

  async function deleteRecord(id) {
    const prevRecords = records;
    setRecords((prev) => prev.filter((record) => record.id !== id));
    try {
      const res = await fetch(`/api/records?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!data.ok) {
        if (data.error === "supabase_not_configured") {
          setStorageNotice(data.message || "DB 설정 전이라 브라우저 임시 저장소를 사용합니다.");
          return;
        }
        setRecords(prevRecords);
        setStorageNotice(data.message || "DB 삭제 실패로 목록을 되돌렸습니다.");
      }
    } catch (e) {
      console.warn(e);
      setRecords(prevRecords);
      setStorageNotice("DB 삭제 실패로 목록을 되돌렸습니다.");
    }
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
          <p className="hero-kicker text-base">KB-7기 Lunch Battle</p>
     
          <Button onClick={() => setIsModalOpen(true)}>NEW BATTLE</Button>
        </div>
        <div className="title-row">
          <div>
            <div className="hero-title-stack">
              <h1>ICECREAM QUEST</h1>
              <span className="pixel-icecream" aria-hidden="true" />
            </div>
            <p className="hero-subtitle">가위바위보 파티의 후원자와 전리품을 기록하세요</p>
          </div>
        </div>
        <NaturalInputChat compact existingPlayers={players} onDraft={handleDraftFromAi} />
        {storageNotice ? <p className="storage-notice">{storageNotice}</p> : null}
      </header>

      <RecordList
        records={records}
        query={query}
        setQuery={setQuery}
        selectedPlayer={selectedPlayer}
        setSelectedPlayer={setSelectedPlayer}
        onDelete={deleteRecord}
        title="RECENT BATTLE LOG"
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
              <h2 className="section-title">NEW BATTLE</h2>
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
