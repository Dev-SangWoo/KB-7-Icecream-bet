"use client";

import { useMemo, useState } from "react";
import Card from "./ui/Card";
import PlayerProfileAvatar from "./PlayerProfileAvatar";
import { buildStats } from "../lib/stats";
import { formatKrw } from "../lib/design/styles";

export default function StatsDashboard({ records }) {
  const stats = buildStats(records);
  const [sortBy, setSortBy] = useState("wins");

  const sortedPlayers = useMemo(() => {
    const list = [...stats.players];
    const compareByName = (a, b) => a.name.localeCompare(b.name, "ko");

    if (sortBy === "wins") {
      list.sort((a, b) => b.wins - a.wins || compareByName(a, b));
    } else if (sortBy === "losses") {
      list.sort((a, b) => b.losses - a.losses || compareByName(a, b));
    } else if (sortBy === "amount") {
      list.sort((a, b) => b.paidAmount - a.paidAmount || compareByName(a, b));
    } else {
      list.sort(compareByName);
    }

    return list;
  }, [sortBy, stats.players]);

  return (
    <Card decoration="tack">
      <h2 className="section-title">통계 대시보드 📊</h2>
      <div className="stats-summary-row" role="group" aria-label="전체 요약">
        <div className="stats-summary-bubble stats-summary-bubble--a">
          총 게임 <span className="stats-summary-num">{stats.totalGames}</span>
        </div>
        <div className="stats-summary-bubble stats-summary-bubble--b">
          총 금액 <span className="stats-summary-num">{formatKrw(stats.totalAmount)}</span>
        </div>
      </div>
      <div className="stats-filter-row">
        <label htmlFor="stats-sort-filter" className="muted stats-filter-label">
          정렬 기준
        </label>
        <select
          id="stats-sort-filter"
          className="select stats-filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="wins">승 많은 순</option>
          <option value="losses">패 많은 순</option>
          <option value="amount">기부 금액 큰 순</option>
          <option value="name">이름순</option>
        </select>
      </div>
      <div className="stats-players">
        {sortedPlayers.map((player) => (
          <article key={player.name} className="player-stat-card">
            <div className="player-stat-header">
              <PlayerProfileAvatar name={player.name} size={52} />
              <p className="player-name">{player.name}</p>
            </div>
            <div className="player-meta-grid">
              <span className="meta-pill">승: {player.wins}</span>
              <span className="meta-pill">패: {player.losses}</span>
              <span className="meta-pill">기부 횟수: {player.paidCount}</span>
              <span className="meta-pill">기부 금액: {formatKrw(player.paidAmount)}</span>
            </div>
          </article>
        ))}
        {sortedPlayers.length === 0 ? <p className="muted">아직 통계가 없어요.</p> : null}
      </div>
    </Card>
  );
}
