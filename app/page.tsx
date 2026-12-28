import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { getDataset } from "@/lib/data";
import { buildGame, weekStamp } from "@/lib/game";
import { BrandName, SourceLine } from "@/components/Source";
import { aiPath, brandPath, questionPath } from "@/lib/links";
import { neunOf, ragoOf } from "@/lib/josa";
import { brandRecords, findings } from "@/lib/records";
import { LEDE, shortWeek, TITLE } from "@/lib/site";
import { Play } from "./play";

export const revalidate = 21600;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const data = await getDataset();
  const game = buildGame(data.topics);
  const period = shortWeek(data.fromWeek, data.toWeek);
  const live = !data.sample;
  const found = findings(game);
  const brands = brandRecords(game);
  return (
    <div className="page">
      <main>
        <h1 className="title">{TITLE}</h1>
        <p className="lede">{LEDE}</p>
        <Play game={game} week={weekStamp(data.toWeek)} live={live} period={period} />

        {/* 게임을 하지 않아도 읽을 수 있는 기록. 검색에도 이 내용이 잡힙니다. */}
        <section className="after index">
          <h2>이번 측정에서 드러난 것</h2>
          <ul className="links found">
            {found.mostSplit && (
              <li>
                AI끼리 가장 크게 갈린 질문은{" "}
                <Link href={questionPath(found.mostSplit.topic.id!)}>{found.mostSplit.topic.label}</Link>입니다. AI{" "}
                {found.mostSplit.answered}명이 {found.mostSplit.split}가지로 답했습니다.
              </li>
            )}
            {found.agreed.length > 0 ? (
              found.agreed.slice(0, 3).map((r) => (
                <li key={r.topic.key}>
                  <Link href={questionPath(r.topic.id!)}>{r.topic.label}</Link>
                  {neunOf(r.topic.label)} AI {r.answered}명이 모두 <BrandName brand={r.brand} live={live} />
                  {ragoOf(r.brand.name)} 답했습니다.
                </li>
              ))
            ) : (
              <li>AI 모두가 같은 답을 낸 질문은 없었습니다.</li>
            )}
          </ul>
          <p>GenRank가 매주 새로 재기 때문에, 다음 주에는 AI들의 답과 내 비서가 달라질 수 있습니다.</p>
          <SourceLine live={live} week={period} />

          <h2>질문별 면접 기록</h2>
          <p>같은 질문에 AI {game.ais.length}명이 각자 가장 자주 한 답입니다.</p>
          <ul className="links">
            {game.topics.map((t) => (
              <li key={t.key}>
                <Link href={questionPath(t.id!)}>{t.question}</Link>
              </li>
            ))}
          </ul>
          <h2>AI 이력서</h2>
          <p>AI 한 명이 질문마다 한 답을 모았습니다.</p>
          <ul className="links">
            {game.ais.map((a) => (
              <li key={a.id}>
                <Link href={aiPath(a.id)}>{a.name}</Link>
              </li>
            ))}
          </ul>
          <h2>브랜드 기록</h2>
          <p>AI가 대표 답으로 낸 브랜드 {brands.length}개입니다.</p>
          <ul className="links inline">
            {brands.map((r) => (
              <li key={r.brand.code}>
                <Link href={brandPath(r.brand)}>{r.brand.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer data={data} />
    </div>
  );
}
