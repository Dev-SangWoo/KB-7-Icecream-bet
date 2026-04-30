import { PARTICIPANTS } from "./participants";

/**
 * "상우" → "홍상우", "민호" → "이민호" 처럼 등록 풀에서 유일하면 풀네임으로 맞춤.
 * 풀에 정확히 있으면 그대로, 0명·여러 명이면 입력 문자열 유지(사용자가 폼에서 고침).
 */
export function resolveToRegisteredName(name) {
  if (name == null) return null;
  const value = String(name).trim();
  if (!value) return null;
  if (PARTICIPANTS.includes(value)) return value;
  const candidates = PARTICIPANTS.filter((n) => n.endsWith(value));
  if (candidates.length === 1) return candidates[0];
  return value;
}

export function resolveNameList(names) {
  if (!Array.isArray(names)) return [];
  return names.map((n) => resolveToRegisteredName(n) || n);
}

/** 참가자 추가 입력란용: 매칭 없음 → null, 복수 매칭 → "__AMBIGUOUS__" */
export function resolveParticipantNameForUi(inputName) {
  const value = String(inputName ?? "").trim();
  if (!value) return null;
  if (PARTICIPANTS.includes(value)) return value;
  const candidates = PARTICIPANTS.filter((name) => name.endsWith(value));
  if (candidates.length === 1) return candidates[0];
  if (candidates.length > 1) return "__AMBIGUOUS__";
  return null;
}
