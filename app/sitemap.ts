import type { MetadataRoute } from "next";
import { getDataset } from "@/lib/data";
import { buildGame } from "@/lib/game";
import { aiPath, brandPath, questionPath } from "@/lib/links";
import { brandRecords } from "@/lib/records";
import { SITE_URL } from "@/lib/site";

export const revalidate = 21600;

/** 결과(/r/…)는 사람마다 달라 넣지 않습니다. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getDataset();
  const game = buildGame(data.topics);
  const lastModified = data.toWeek ? new Date(data.toWeek) : undefined;
  const page = (path: string, priority: number) => ({ url: `${SITE_URL}${path}`, lastModified, priority });
  return [
    page("/", 1),
    page("/how", 0.5),
    ...game.topics.map((t) => page(questionPath(t.id!), 0.8)),
    ...game.ais.map((a) => page(aiPath(a.id), 0.7)),
    ...brandRecords(game).map((r) => page(brandPath(r.brand), 0.6)),
  ];
}
