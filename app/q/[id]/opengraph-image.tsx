import { OG_SIZE, ogCard, ogFoot } from "@/lib/og";
import { loadQuestion } from "@/lib/pages";

export const alt = "질문 하나에 AI 여섯 명이 한 답을 적은 면접 기록 카드";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 21600;

export default async function Card({ params }: { params: Promise<{ id: string }> }) {
  const q = await loadQuestion((await params).id);
  if (!q) return ogCard({ kicker: "면접 기록", heading: "기록을 찾을 수 없음", lines: [], foot: "" });
  const lines = q.record.lines
    .filter((l) => l.brand)
    .map((l) => `${q.game.ais[l.ai].name}: ${l.brand!.name}`);
  return ogCard({ kicker: "면접 기록", heading: q.topic.question, lines, foot: ogFoot(q.live, q.period) });
}
