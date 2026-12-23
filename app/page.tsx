import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { getDataset } from "@/lib/data";
import { buildGame, weekStamp } from "@/lib/game";
import { aiPath, questionPath } from "@/lib/links";
import { LEDE, shortWeek, TITLE } from "@/lib/site";
import { Play } from "./play";

export const revalidate = 21600;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const data = await getDataset();
  const game = buildGame(data.topics);
  const period = shortWeek(data.fromWeek, data.toWeek);
  return (
    <div className="page">
      <main>
        <h1 className="title">{TITLE}</h1>
        <p className="lede">{LEDE}</p>
        <Play game={game} week={weekStamp(data.toWeek)} live={!data.sample} period={period} />

        {/* 게임을 하지 않아도 읽을 수 있는 기록. 검색에도 이 내용이 잡힙니다. */}
        <section className="after index">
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
        </section>
      </main>
      <Footer data={data} />
    </div>
  );
}
