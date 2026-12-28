import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { BrandName, SourceLine } from "@/components/Source";
import { aiPath, brandPath, questionPath } from "@/lib/links";
import { loadQuestion } from "@/lib/pages";

export const revalidate = 21600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const q = await loadQuestion((await params).id);
  if (!q) return { title: "면접 기록을 찾을 수 없습니다", robots: { index: false } };
  const names = q.game.ais.map((a) => a.name);
  const title = `${q.topic.label} 추천, AI ${names.length}명은 뭐라고 할까`;
  const description = `“${q.topic.question}” ${names.slice(0, 3).join(", ")} 등 AI ${names.length}명이 GenRank 측정(${q.period})에서 가장 자주 한 ${q.topic.label} 추천을 비교합니다.`;
  const path = questionPath(q.topic.id!);
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function Question({ params }: Props) {
  const q = await loadQuestion((await params).id);
  if (!q) notFound();
  const { game, topic, record, live, period, data } = q;

  return (
    <div className="page">
      <main>
        <article className="paper">
          <header>
            <span>면접 기록</span>
            <span>{topic.categoryName}</span>
          </header>
          <h1 className="record-title">{topic.question}</h1>
          <p>
            AI {game.ais.length}명 중 {record.answered}명이 답했고, 답은 {record.split}갈래로 갈렸습니다. 같은 질문을 여러 번 했을 때
            가장 자주 한 답입니다.
          </p>
          <ul className="record">
            {record.lines.map((l) => (
              <li key={l.ai}>
                <Link href={aiPath(game.ais[l.ai].id)}>{game.ais[l.ai].name}</Link>
                {l.brand ? (
                  <>
                    <b>
                      <BrandName brand={l.brand} live={live} />
                    </b>
                    <span>
                      {l.trials}번 중 {l.said}번 <small>({l.percent}%)</small>
                    </span>
                  </>
                ) : (
                  <span className="none">이번 측정에서 답이 없었습니다</span>
                )}
              </li>
            ))}
          </ul>
          <SourceLine live={live} week={period} categoryKey={topic.categoryKey} categoryName={topic.categoryName} />
          <p className="fine">많이 말했다고 더 좋은 브랜드라는 뜻은 아닙니다. AI가 답변에서 그 이름을 얼마나 자주 꺼냈는지만 셉니다.</p>
        </article>

        <div className="actions">
          <Link className="primary" href="/">
            이 AI들 면접 보러 가기
          </Link>
        </div>

        <section className="after">
          <h2>이 질문에 나온 브랜드 기록</h2>
          <ul className="links">
            {topic.brands.map((b) => (
              <li key={b.code}>
                <Link href={brandPath(b)}>{b.name}</Link>
              </li>
            ))}
          </ul>
          <h2 className="gap">다른 질문의 면접 기록</h2>
          <ul className="links">
            {game.topics
              .filter((t) => t.id !== topic.id)
              .map((t) => (
                <li key={t.key}>
                  <Link href={questionPath(t.id!)}>{t.question}</Link>
                </li>
              ))}
          </ul>
        </section>
      </main>
      <Footer data={data} />
    </div>
  );
}
