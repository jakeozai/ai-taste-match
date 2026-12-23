import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { getDataset } from "@/lib/data";
import { MAX_ROUNDS, WARNING_LIMIT } from "@/lib/engine";
import { buildGame } from "@/lib/game";
import { aiPath, categoryUrl, GENRANK_HOME, questionPath } from "@/lib/links";
import { shortWeek } from "@/lib/site";

export const revalidate = 21600;
export const metadata: Metadata = {
  title: "규칙과 데이터",
  description: "AI 해고 게임이 누구를 위한 것인지, AI의 답을 GenRank 데이터에서 어떻게 가져오는지, 해고 규칙과 한계를 적었습니다.",
  alternates: { canonical: "/how" },
};

export default async function How() {
  const data = await getDataset();
  const game = buildGame(data.topics);
  const crew = game.ais.map((a) => a.name);
  const period = shortWeek(data.fromWeek, data.toWeek);
  return (
    <div className="page">
      <main className="paper prose">
        <h1>규칙과 데이터</h1>

        <h2>누가, 언제 여나요</h2>
        <p>
          치킨을 시키기 전, 선크림을 다 썼을 때처럼 뭘 살지 AI에게 물어보려는 사람을 위한 게임입니다. {crew.slice(0, 3).join(", ")} 등
          어느 AI에게 물어봐야 내 입맛에 맞는 답이 나올지, 질문 대여섯 개로 정할 수 있습니다.
        </p>

        <h2>지금은 어떻게 하고, 뭐가 나아지나요</h2>
        <ul>
          <li>지금은 손에 익은 AI 하나에만 묻거나, 같은 질문을 여러 AI에 하나씩 붙여 넣어 답을 비교합니다.</li>
          <li>
            AI는 같은 질문에도 물을 때마다 답이 달라서, 한 번 물어본 답으로 비교하면 운에 따라 결과가 바뀝니다. 이 게임은 GenRank가 매주 같은
            질문을 여러 번 해서 센 답을 쓰므로, 그 AI가 꾸준히 하는 추천끼리 비교합니다.
          </li>
          <li>답만 고르면 되니 질문을 직접 쓰거나 여러 앱을 오갈 필요가 없고, 결과로 분야별로 어느 AI에게 물어보면 되는지 남습니다.</li>
        </ul>

        <h2>AI의 답은 어디서 오나요</h2>
        <p>
          <a href={GENRANK_HOME}>GenRank</a>는 매주 {crew.join(", ")}에 같은 질문을 하고 답변에 나온 브랜드를 셉니다. 이 게임은 최근 4주
          {period && `(${period})`} 답변에서 그 AI가 가장 자주 말한 브랜드를 그 AI의 추천으로 씁니다. 게임하는 동안 AI에 새로 물어보지는
          않습니다. 질문마다 AI들이 한 답은 면접 기록에서, AI마다 한 답은 이력서에서 볼 수 있습니다.
        </p>

        <h2>해고 규칙</h2>
        <ul>
          <li>채택되지 않은 AI는 경고를 1번 받고, 경고 {WARNING_LIMIT}번이면 해고됩니다.</li>
          <li>&lsquo;다 별로다&rsquo;를 누르면 아무도 경고를 받지 않습니다.</li>
          <li>다음 질문은 남은 AI들의 답이 갈리는 것 중에서 나옵니다.</li>
          <li>
            질문 {MAX_ROUNDS}개를 다 쓰거나 남은 AI의 답이 더는 갈리지 않으면, 채택된 횟수가 많은 AI를 정규직으로 정합니다. 횟수도 같으면 내가
            고른 브랜드를 답변에서 더 자주 말한 쪽입니다.
          </li>
          <li>어느 AI가 어느 캐릭터인지는 판마다 섞입니다.</li>
        </ul>

        <h2>알아 두실 점</h2>
        <ul>
          <li>캐릭터의 대사는 지어낸 농담입니다. 대사에 나오는 횟수는 측정된 숫자입니다.</li>
          <li>해고와 정규직은 이 게임의 규칙으로 정한 것이며 GenRank의 순위나 지표가 아닙니다.</li>
          <li>AI가 자주 말하거나 내가 고르지 않았다는 것이 브랜드의 품질을 뜻하지는 않습니다.</li>
          <li>고른 답은 서버에 저장하지 않고 결과 주소에만 담습니다.</li>
          <li>GenRank 응답이 늦으면 안내 화면이 먼저 나오고, 받지 못하면 오류 화면에서 다시 불러올 수 있습니다. 가상 데이터로 대신 채우지 않습니다.</li>
        </ul>

        <h2>질문에 쓴 GenRank 카테고리</h2>
        <ul>
          {game.topics.map((t) => (
            <li key={t.key}>
              <Link href={questionPath(t.id!)}>{t.question}</Link>
              {" · "}
              {data.sample || !t.categoryKey ? t.categoryName : <a href={categoryUrl(t.categoryKey)}>GenRank {t.categoryName}</a>}
            </li>
          ))}
        </ul>

        <h2>AI 이력서</h2>
        <ul>
          {game.ais.map((a) => (
            <li key={a.id}>
              <Link href={aiPath(a.id)}>{a.name}</Link>
            </li>
          ))}
        </ul>
        <Link className="primary" href="/">
          AI 출근시키기
        </Link>
      </main>
      <Footer data={data} />
    </div>
  );
}
