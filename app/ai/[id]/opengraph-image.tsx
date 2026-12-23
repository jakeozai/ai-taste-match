import { OG_SIZE, ogCard, ogFoot } from "@/lib/og";
import { loadAi } from "@/lib/pages";

export const alt = "AI 한 명이 질문마다 한 추천을 모은 이력서 카드";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 21600;

export default async function Card({ params }: { params: Promise<{ id: string }> }) {
  const a = await loadAi((await params).id);
  if (!a) return ogCard({ kicker: "이력서", heading: "이력서를 찾을 수 없음", lines: [], foot: "" });
  const lines = a.resume.rows.filter((r) => r.brand).map((r) => `${r.topic.label}: ${r.brand!.name}`);
  return ogCard({ kicker: "이력서", heading: `${a.ai.name} 추천 이력서`, lines, foot: ogFoot(a.live, a.period) });
}
