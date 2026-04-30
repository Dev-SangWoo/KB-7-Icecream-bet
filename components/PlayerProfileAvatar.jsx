"use client";

import { getPlayerProfileSpriteStyle } from "../lib/playerProfileSprite";

/**
 * 5×4 스프라이트에서 이름 기반으로 20종 중 하나를 보여주는 원형 썸네일
 */
export default function PlayerProfileAvatar({ name, size = 56, className = "" }) {
  const style = {
    ...getPlayerProfileSpriteStyle(name),
    width: size,
    height: size,
    minWidth: size,
    minHeight: size,
  };
  return (
    <div
      className={`player-profile-avatar ${className}`.trim()}
      style={style}
      role="img"
      aria-label={`${name} 프로필`}
    />
  );
}
