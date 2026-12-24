import type { ReactNode } from "react";
import { agreements, lastMistake, type Game, type State } from "@/lib/engine";
import { eul, neun } from "@/lib/josa";
import type { SourceShare } from "@/lib/sources";
import Link from "next/link";
import { aiPath, questionPath } from "@/lib/links";
import { Crew } from "./Crew";
import { BrandName, SourceLine } from "./Source";

type Props = {
  game: Game;
  state: State;
  faces: number[];
  date: string;
  /** 측정 기간. 예: 2026.11.22~12.13 */
  period: string;
  /** 실제 GenRank 데이터인지 */
  live: boolean;
  sources: SourceShare[];
  children: ReactNode;
};

/** 결과: 인사 발령 통지서 */
export function Notice({ game, state, faces, date, period, live, sources, children }: Props) {
  const winner = state.winner!;
  const hero = game.ais[winner].name;
  const wins = agreements(state, winner);
  const asked = state.rounds.filter((r) => r.pick);
  const others = state.alive.filter((ai) => ai !== winner);

  return (
    <>
      <article className="paper">
        <header>
          <span>인사 발령</span>
          <span>{date}</span>
        </header>
        <div className="hired">
          <Crew kind={faces[winner]} mood="happy" />
          <h1>
            {eul(hero)} <span className="nowrap">정규직으로</span> <span className="nowrap">전환합니다</span>
          </h1>
        </div>
        <p>
          질문 {asked.length}개 중 {wins.length}개에서 사장님과 입맛이 같았습니다.
          {state.tieBroken && " 끝까지 남은 AI가 여럿이라, 사장님이 고른 답을 더 자주 말한 쪽으로 정했습니다."}
        </p>
        {wins.length > 0 && (
          <p>
            <b>담당 업무</b> {wins.map((r) => r.topic.label).join(", ")} 추천
          </p>
        )}

        <h2>해고자 명단</h2>
        <ul className="dismissed">
          {[...state.fired.map((f) => f.ai), ...others].map((ai) => {
            const why = lastMistake(state, ai);
            return (
              <li key={ai}>
                <Crew kind={faces[ai]} mood="sad" box />
                <span>
                  <b>{game.ais[ai].name}</b>
                  {others.includes(ai)
                    ? "아깝게 전환 실패"
                    : why && `${why.label} 물었더니 ${why.brand ? `“${why.brand}”` : "대답을 못 함"}`}
                </span>
              </li>
            );
          })}
        </ul>
        <footer>
          <span>위와 같이 발령합니다.</span>
          <span>사장 나</span>
          <span className="stamp seal" aria-hidden="true">
            입맛
            <br />
            대로
          </span>
        </footer>
      </article>

      {children}

      <section className="after">
        <h2>이런 건 이 AI에게 물어보세요</h2>
        <p>해고된 AI라도 내 입맛을 맞힌 분야가 있습니다.</p>
        <ul className="duties">
          {asked.map((r) => {
            const right = game.ais.filter((_, i) => r.topic.brands[r.topic.answer[i]]?.code === r.pick!.code);
            return (
              <li key={r.topic.key}>
                <span>{r.topic.id ? <Link href={questionPath(r.topic.id)}>{r.topic.label}</Link> : r.topic.label}</span>
                <b>
                  <BrandName brand={r.pick!} live={live} />
                </b>
                <span>{right.length === game.ais.length ? "AI 모두" : right.map((a) => a.name).join(", ")}</span>
              </li>
            );
          })}
        </ul>
        <SourceLine live={live} week={period} />
        <p className="next">
          <Link href={aiPath(game.ais[winner].id)}>{hero} 이력서 보기</Link>: 오늘 안 물어본 분야에서는 뭐라고 답하는지 미리 볼 수 있습니다.
        </p>
      </section>

      {sources.length > 0 && (
        <section className="after">
          <h2>{neun(hero)} 뭘 보고 추천할까요</h2>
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
          <SourceLine live={live} week={`${date} 시작 주`} />
        </section>
      )}
    </>
  );
}
