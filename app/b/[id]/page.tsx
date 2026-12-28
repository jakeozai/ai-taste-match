import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { SourceLine } from "@/components/Source";
import { eul } from "@/lib/josa";
import { aiPath, brandPath, brandUrl, questionPath } from "@/lib/links";
import { loadBrand } from "@/lib/pages";

export const revalidate = 21600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ id: string }> };

const idOf = async (params: Props["params"]) => {
  const raw = (await params).id;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await loadBrand(await idOf(params));
  if (!b) return { title: "브랜드 기록을 찾을 수 없습니다", robots: { index: false } };
  const name = b.record.brand.name;
  const labels = b.record.rows.map((r) => r.topic.label);
  const title = `${eul(name)} 추천한 AI`;
  const description = `${labels.join(", ")} 질문에서 ${eul(name)} 가장 자주 답한 AI와 횟수입니다. GenRank 측정(${b.period}) 기준.`;
  const path = brandPath(b.record.brand);
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function Brand({ params }: Props) {
  const b = await loadBrand(await idOf(params));
  if (!b) notFound();
  const { game, record, live, period, data } = b;
  const { brand } = record;

  return (
    <div className="page">
      <main>
        <article className="paper">
          <header>
            <span>브랜드 기록</span>
            <span>{period}</span>
          </header>
          <h1 className="record-title">{brand.name}</h1>
          <p>
            AI가 같은 질문을 여러 번 받았을 때 이 브랜드를 가장 자주 답한 경우만 모았습니다. 질문 {record.rows.length}개에 나왔습니다.
          </p>
          <ul className="record">
            {record.rows.map(({ topic, lines }) => (
              <li key={topic.key}>
                <Link href={questionPath(topic.id!)}>{topic.label}</Link>
                <span className="who-said">
                  {lines.map((l) => (
                    <span key={l.ai}>
                      <Link href={aiPath(game.ais[l.ai].id)}>{game.ais[l.ai].name}</Link>{" "}
                      <small>
                        {l.trials}번 중 {l.said}번
                      </small>
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          <SourceLine live={live} week={period} />
          {live && brand.slug && (
            <p className="source">
              <a href={brandUrl(brand.slug)}>GenRank에서 {brand.name} 원본 보기</a>
            </p>
          )}
          <p className="fine">AI가 답변에서 이 이름을 얼마나 자주 꺼냈는지만 셉니다. 브랜드의 품질이나 판매 순위를 뜻하지 않습니다.</p>
        </article>
        <div className="actions">
          <Link className="primary" href="/">
            AI 면접 보러 가기
          </Link>
        </div>
      </main>
      <Footer data={data} />
    </div>
  );
}
