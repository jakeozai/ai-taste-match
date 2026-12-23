import { getDataset } from "@/lib/data";
import { buildGame } from "@/lib/game";
import { OG_SIZE, ogCard, ogFoot } from "@/lib/og";
import { shortWeek } from "@/lib/site";

export const alt = "입맛 안 맞는 AI 해고하기: AI 여섯 명에게 뭘 살지 묻고 해고하는 게임";
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 21600;

export default async function Card() {
  const data = await getDataset();
  const names = buildGame(data.topics).ais.map((a) => a.name);
  return ogCard({
    kicker: "수습사원 모집",
    heading: "입맛 안 맞는 AI는 해고합니다",
    lines: [`${names.slice(0, 3).join(", ")} 등 AI ${names.length}명이 출근했습니다.`, "뭘 살지 물어보고, 경고 3번이면 해고."],
    foot: ogFoot(!data.sample, shortWeek(data.fromWeek, data.toWeek)),
  });
}
