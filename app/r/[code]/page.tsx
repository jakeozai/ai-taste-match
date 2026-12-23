import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Notice } from "@/components/Notice";
import { getAllCitations, getDataset } from "@/lib/data";
import { shareText, shortWeek } from "@/lib/site";
import { sourceShares } from "@/lib/sources";
import { loadResult } from "./load";
import { ShareResult } from "./share";

export const revalidate = 21600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await loadResult((await params).code);
  if (!r) return { title: "발령을 찾을 수 없습니다" };
  const title = shareText(r.hero.name, r.game.ais.length - 1);
  return { title: { absolute: title }, openGraph: { title }, robots: { index: false } };
}

export default async function Result({ params }: Props) {
  const r = await loadResult((await params).code);
  if (!r) notFound();
  const data = await getDataset();
  const sources = sourceShares(await getAllCitations(data.topics), r.hero.id);

  return (
    <div className="page">
      <main>
        {r.outdated && (
          <p className="outdated">지난 측정 때 받은 발령입니다. 이번 주 답변으로 다시 계산해서 결과가 달라졌을 수 있습니다.</p>
        )}
        <Notice game={r.game} state={r.state} faces={r.faces} date={data.toWeek.replaceAll("-", ".")}
          period={shortWeek(data.fromWeek, data.toWeek)}
          live={!data.sample}
          sources={sources}
        >
          <ShareResult text={shareText(r.hero.name, r.game.ais.length - 1)} code={(await params).code} />
        </Notice>
      </main>
      <Footer data={data} />
    </div>
  );
}
