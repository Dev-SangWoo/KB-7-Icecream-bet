export function buildStats(records) {
  const byPlayer = {};
  let totalAmount = 0;

  for (const record of records) {
    totalAmount += Number(record.amount || 0);
    const loser = record.loser || record.payer;
    for (const player of record.players || []) {
      if (!byPlayer[player]) {
        byPlayer[player] = { wins: 0, losses: 0, paidCount: 0, paidAmount: 0 };
      }
      if (loser === player) byPlayer[player].losses += 1;
      else byPlayer[player].wins += 1;
      if (loser === player) {
        byPlayer[player].paidCount += 1;
        byPlayer[player].paidAmount += Number(record.amount || 0);
      }
    }
  }

  return {
    totalAmount,
    totalGames: records.length,
    players: Object.entries(byPlayer).map(([name, value]) => ({ name, ...value })),
  };
}
