import { accentCycle, clashBorders } from "./tokens";

export function sectionColors(index) {
  return {
    bg: accentCycle[index % accentCycle.length],
    border: clashBorders[index % clashBorders.length],
  };
}

export function formatKrw(amount) {
  return new Intl.NumberFormat("ko-KR").format(amount || 0) + "원";
}

export function joinPlayers(players) {
  return (players || []).filter(Boolean).join(", ");
}
