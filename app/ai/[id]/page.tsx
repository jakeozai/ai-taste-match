import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { BrandName, SourceLine } from "@/components/Source";
import { getAllCitations } from "@/lib/data";
import { eul, neun } from "@/lib/josa";
import { aiPath, questionPath } from "@/lib/links";
import { loadAi } from "@/lib/pages";
import { sourceShares } from "@/lib/sources";

export const revalidate = 21600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await loadAi((await params).id);
  if (!a) return { title: "이력서를 찾을 수 없습니다", robots: { index: false } };
  const title = `${a.ai.name} 추천 이력서`;
  const labels = a.resume.rows.filter((r) => r.brand).slice(0, 4).map((r) => r.topic.label);
  const description = `${neun(a.ai.name)} ${labels.join(", ")} 등을 물으면 뭘 추천할까요? GenRank 측정(${a.period})에서 질문 ${a.resume.answered}개에 가장 자주 한 답을 모았습니다.`;
  const path = aiPath(a.ai.id);
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function Resume({ params }: Props) {
  const a = await loadAi((await params).id);
  if (!a) notFound();
  const { game, ai, resume, live, period, data } = a;
  const sources = sourceShares(await getAllCitations(data.topics), ai.id);

  return (
    <div className="page">
      <main>
        <article className="paper">
          <header>
            <span>이력서</span>
            <span>{period}</span>
          </header>
          <h1 className="record-title">{ai.name}</h1>
          <p>
            질문 {resume.answered}개에 답했습니다. 그중 {resume.firm.length}개는 같은 질문을 열 번 하면 여덟 번 넘게 같은 답을 했고,{" "}
            {resume.alone.length}개는 다른 AI 누구와도 답이 겹치지 않았습니다.
          </p>
          <ul className="record">
            {resume.rows.map((r) => (
              <li key={r.topic.key}>
                <Link href={questionPath(r.topic.id!)}>{r.topic.label}</Link>
                {r.brand ? (
                  <>
                    <b>
                      <BrandName brand={r.brand} live={live} />
                    </b>
                    <span>
                      {r.trials}번 중 {r.said}번
                      <small>
                        {r.same.length === 0 ? " 혼자만 이 답" : ` ${r.same.map((o) => game.ais[o].name).join(", ")}도 같은 답`}
                      </small>
                    </span>
                  </>
                ) : (
                  <span className="none">이번 측정에서 답이 없었습니다</span>
                )}
              </li>
            ))}
          </ul>
          <SourceLine live={live} week={period} />
          <p className="fine">
            해고와 정규직은 이 게임의 규칙일 뿐입니다. {eul(ai.name)} 다른 AI보다 낫다거나 못하다고 평가한 기록이 아닙니다.
          </p>
        </article>

        {sources.length > 0 && (
          <section className="after">
            <h2>{neun(ai.name)} 뭘 보고 추천할까요</h2>
            <p>답변 100번 중 그런 사이트를 인용한 횟수입니다.</p>
            <ul className="sources">
              {sources.map((s) => (
                <li key={s.type}>
                  <span>{s.label}</span>
                  <meter min={0} max={100} value={s.mine} aria-label={`${s.label} ${s.mine}번`} />
                  <span>
                    <b>{s.mine}번</b> <small>다른 AI 평균 {s.others}번</small>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="actions">
          <Link className="primary" href="/">
            {eul(ai.name)} 면접 보러 가기
          </Link>
        </div>

        <section className="after">
          <h2>다른 AI 이력서</h2>
          <ul className="links">
            {game.ais
              .filter((o) => o.id !== ai.id)
              .map((o) => (
                <li key={o.id}>
                  <Link href={aiPath(o.id)}>{o.name}</Link>
                </li>
              ))}
          </ul>
        </section>
      </main>
      <Footer data={data} />
    </div>
  );
}
