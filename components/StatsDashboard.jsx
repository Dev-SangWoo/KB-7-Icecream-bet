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
      <h2 className="section-title">PARTY STATUS</h2>
      <div className="stats-summary-row" role="group" aria-label="전체 요약">
        <div className="stats-summary-bubble stats-summary-bubble--a">
          BATTLES <span className="stats-summary-num">{stats.totalGames}</span>
        </div>
        <div className="stats-summary-bubble stats-summary-bubble--b">
          GOLD SPENT <span className="stats-summary-num">{formatKrw(stats.totalAmount)}</span>
        </div>
      </div>
      <div className="stats-filter-row">
        <label htmlFor="stats-sort-filter" className="muted stats-filter-label">
          SORT
        </label>
        <select
          id="stats-sort-filter"
          className="select stats-filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="wins">WIN RANK</option>
          <option value="losses">LOSE RANK</option>
          <option value="amount">GOLD RANK</option>
          <option value="name">NAME</option>
        </select>
      </div>
      <div className="stats-players">
        {sortedPlayers.map((player, index) => (
          <article key={player.name} className="player-stat-card">
            <span className="player-rank">#{index + 1}</span>
            <div className="player-stat-header">
              <PlayerProfileAvatar name={player.name} size={52} />
              <p className="player-name">{player.name}</p>
            </div>
            <div className="player-meta-grid">
              <span className="meta-pill">WIN {player.wins}</span>
              <span className="meta-pill">LOSE {player.losses}</span>
              <span className="meta-pill">PAY {player.paidCount}</span>
              <span className="meta-pill">GOLD {formatKrw(player.paidAmount)}</span>
            </div>
          </article>
        ))}
        {sortedPlayers.length === 0 ? <p className="muted">아직 파티 스탯이 없어요.</p> : null}
      </div>
    </Card>
  );
}
