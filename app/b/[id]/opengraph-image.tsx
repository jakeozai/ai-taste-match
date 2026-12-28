import { OG_SIZE, ogCard, ogFoot } from "@/lib/og";
import { loadBrand } from "@/lib/pages";

export const alt = "브랜드 하나를 가장 자주 답한 AI를 질문별로 적은 카드";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 21600;

export default async function Card({ params }: { params: Promise<{ id: string }> }) {
  const raw = (await params).id;
  let id = raw;
  try {
    id = decodeURIComponent(raw);
  } catch {}
  const b = await loadBrand(id);
  if (!b) return ogCard({ kicker: "브랜드 기록", heading: "기록을 찾을 수 없음", lines: [], foot: "" });
  const lines = b.record.rows.map((r) => `${r.topic.label}: ${r.lines.map((l) => b.game.ais[l.ai].name).join(", ")}`);
  return ogCard({ kicker: "브랜드 기록", heading: b.record.brand.name, lines, foot: ogFoot(b.live, b.period) });
}
