export function buildParsePrompt(input, context = {}) {
  const existingPlayers = (context.players || []).join(", ");
  const today = context.today || new Date().toISOString().slice(0, 10);
  const yesterday = context.yesterday || shiftDate(today, -1);
  const twoDaysAgo = context.twoDaysAgo || shiftDate(today, -2);
  return `
아래 한국어 문장을 점심 가위바위보 아이스크림 내기 기록 JSON으로 파싱해.
결과는 오직 JSON 한 개만 반환해. 키 이름을 정확히 맞춰.

이름은 **성+이름 전체**를 써도 되고, **이름(둘째 글자만/일상에서 부르는 이름)**만 써도 된다. 문맥에 맞게 players·loser·payer에 일관되게 넣으면 된다(앱이 등록된 참가자 풀에 맞게 자동으로 이어 붙이기도 함).

필드:
- date: string | null (YYYY-MM-DD, 없으면 null)
- players: string[] (참가자 전체 이름, 없으면 [])
- loser: string | null (후원자=결제한 사람, 없으면 null. payer와 동일 의미면 loser에 넣어도 됨)
- payer: string | null (loser와 같게 맞춰도 됨)
- item: string | null (구매한 것, 없으면 null)
- amount: number | null (원 단위 숫자, 없으면 null)
- memo: string | null
- missingFields: string[] (누락 항목 키: "date" | "players" | "loser" | "payer" | "item" | "amount")
- followupQuestion: string | null (누락이 있을 때만 한국어로 짧게 질문)

참고: winner 필드는 사용하지 않아도 됨(내부에서 계산).

날짜 기준:
- 오늘 = ${today}
- 어제 = ${yesterday}
- 그제/그저께 = ${twoDaysAgo}
- 입력에 "오늘", "금일"이 있으면 date는 반드시 "${today}"
- 입력에 "어제"가 있으면 date는 반드시 "${yesterday}"
- 입력에 "그제" 또는 "그저께"가 있으면 date는 반드시 "${twoDaysAgo}"

현재 알려진 참가자 풀: ${existingPlayers || "없음"}
입력 문장: ${input}
  `.trim();
}

export function shiftDate(baseDate, days) {
  const d = new Date(`${baseDate}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getRelativeDateFromText(input, today = new Date().toISOString().slice(0, 10)) {
  const text = String(input || "");
  if (/(그저께|그제)/.test(text)) return shiftDate(today, -2);
  if (/어제/.test(text)) return shiftDate(today, -1);
  if (/(오늘|금일)/.test(text)) return today;
  return null;
}

export function fallbackParse(input) {
  const today = new Date().toISOString().slice(0, 10);
  const date = getRelativeDateFromText(input, today);
  const amountMatch = input.match(/(\d[\d,]*)\s*원/);
  const amount = amountMatch ? Number(amountMatch[1].replaceAll(",", "")) : null;
  return {
    date,
    players: [],
    winner: null,
    loser: null,
    payer: null,
    item: null,
    amount,
    memo: input,
    missingFields: ["date", "players", "loser", "payer", "item", "amount"].filter((k) => {
      if (k === "amount" && amount) return false;
      if (k === "date" && date) return false;
      return true;
    }),
    followupQuestion: "참가자, 후원자, 구매 항목, 금액을 알려주세요.",
  };
}
