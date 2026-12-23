const host = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = host ? (host.startsWith("http") ? host : `https://${host}`) : "http://localhost:3000";
export const TITLE = "입맛 안 맞는 AI 해고하기";
export const DESCRIPTION =
  "수습사원 AI 6명에게 뭘 살지 물어보세요. 마음에 안 드는 답 세 번이면 해고, 끝까지 남은 한 명이 내 추천 비서입니다.";

/** 첫 화면 맨 위 한 줄 설명 */
export const LEDE = "치킨부터 노트북까지 뭘 살지 AI 6명에게 물어보고, 입맛 안 맞는 AI는 해고하는 게임입니다.";

export const shortWeek = (from: string, to: string) => {
  const f = (d: string) => d.replaceAll("-", ".");
  return from && to ? `${f(from)}~${f(to).slice(from.slice(0, 4) === to.slice(0, 4) ? 5 : 0)}` : "";
};

export const shareText = (winner: string, fired: number) =>
  `내 추천 비서는 ${winner}. 입맛 안 맞는 AI ${fired}명은 해고했습니다.`;
