import rabbit from "../src/assets/rabbit.png";
import el from "../src/assets/el.png";
import bro from "../src/assets/bro.png";
import bear from "../src/assets/bear.png";
import alpa from "../src/assets/alpa.png";

/** 가로 4분할 스프라이트 시트 (총 5장 → 20종) */
const SHEETS = [rabbit, el, bro, bear, alpa];
const POSES_PER_SHEET = 4;
const TOTAL_PROFILES = SHEETS.length * POSES_PER_SHEET;

function hashPlayerName(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (Math.imul(31, h) + name.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % TOTAL_PROFILES;
}

/**
 * 플레이어 이름 → 0..19 인덱스 (같은 이름은 항상 동일)
 */
export function getPlayerProfileIndex(name) {
  return hashPlayerName(String(name || ""));
}

/**
 * 통계 카드 등에서 쓰는 배경 스프라이트 스타일 (한 칸만 보이게 400% + position)
 */
export function getPlayerProfileSpriteStyle(name) {
  const idx = getPlayerProfileIndex(name);
  const sheetIdx = Math.floor(idx / POSES_PER_SHEET);
  const pose = idx % POSES_PER_SHEET;
  const src = SHEETS[sheetIdx].src;
  const xPercent = pose === 0 ? 0 : (pose / (POSES_PER_SHEET - 1)) * 100;

  return {
    backgroundImage: `url(${src})`,
    backgroundSize: `${POSES_PER_SHEET * 100}% 100%`,
    backgroundPosition: `${xPercent}% 50%`,
    backgroundRepeat: "no-repeat",
  };
}
