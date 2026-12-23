"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { groupsOf, lastMistake, play, WARNING_LIMIT, type Game, type Move } from "@/lib/engine";
import { complaint, CREW_NAMES, farewell } from "@/lib/lines";
import { Crew, type Mood } from "./Crew";
import { SourceLine } from "./Source";

type Props = {
  game: Game;
  /** 실제 GenRank 데이터인지. 가상 데이터면 원본 링크를 달지 않습니다. */
  live: boolean;
  /** 측정 기간. 예: 2026.11.22~12.13 */
  period: string;
  /** 정규직이 정해졌을 때. 고른 답과 캐릭터 배치를 넘깁니다. */
  onFinish: (moves: Move[], faces: number[]) => void;
};

/** 누가 어느 캐릭터인지 판마다 섞습니다. */
function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function slide(update: () => void) {
  if (!document.startViewTransition) return update();
  document.startViewTransition(() => flushSync(update));
}

export function GameScreen({ game, live, period, onFinish }: Props) {
  const [faces, setFaces] = useState(() => game.ais.map((_, i) => i));
  const [started, setStarted] = useState(false);
  const [moves, setMoves] = useState<Move[]>([]);
  /** 답을 고른 직후. 도장과 반응을 보여 주는 동안 true */
  const [judged, setJudged] = useState(false);
  const [leaving, setLeaving] = useState(false);
  /** 모든 답을 거절하고 끝났을 때 */
  const [nobody, setNobody] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);

  const state = play(game, moves);
  const last = state.rounds.at(-1);
  const topic = judged && last ? last.topic : state.next;
  /** 방금 고른 답을 반영하기 전에 남아 있던 AI */
  const present = judged && last ? play(game, moves.slice(0, -1)).alive : state.alive;

  useEffect(() => {
    if (started && !judged) heading.current?.focus({ preventScroll: true });
  }, [started, judged, moves.length]);

  // 데이터가 비었거나 AI들의 답이 하나도 갈리지 않으면 게임을 열 수 없습니다.
  if (moves.length === 0 && !state.next) {
    return (
      <section className="opening" role="status">
        <h2 className="title">오늘은 면접이 없습니다</h2>
        <p>이번 주 GenRank 측정에서 답이 갈리는 질문을 찾지 못했습니다. 다음 측정이 나오면 다시 열립니다.</p>
      </section>
    );
  }
  if (!started) {
    return (
      <section className="opening">
        <ul className="lineup" aria-hidden="true">
          {game.ais.map((_, i) => (
            <li key={i}>
              <Crew kind={i} />
            </li>
          ))}
        </ul>
        <p>
          {game.ais.slice(0, 3).map((a) => a.name).join(", ")} 등 AI {game.ais.length}명이 정체를 숨기고 수습사원으로 들어왔습니다.
        </p>
        <p>
          뭘 살지 물어보고 마음에 드는 답을 채택하세요. 경고 {WARNING_LIMIT}번이면 해고하고 정체를 밝힙니다. 끝까지 남은 한 명이 앞으로 추천을
          물어볼 내 비서입니다.
        </p>
        <button
          type="button"
          className="primary"
          onClick={() => {
            setFaces(shuffled(game.ais.length));
            slide(() => setStarted(true));
          }}
        >
          출근시키기
        </button>
      </section>
    );
  }
  if (nobody) {
    return (
      <section className="opening">
        <h2 className="title">뽑을 사람이 없습니다</h2>
        <p>질문 {moves.length}개에서 모두 “다 별로다”를 고르셨습니다. 하나라도 채택하면 정규직이 정해집니다.</p>
        <button
          type="button"
          className="primary"
          onClick={() => {
            setMoves([]);
            setJudged(false);
            setNobody(false);
          }}
        >
          다시 물어보기
        </button>
      </section>
    );
  }
  if (!topic) {
    return <p className="status" role="status">인사 발령을 쓰고 있습니다</p>;
  }

  const nameOf = (ai: number) => CREW_NAMES[faces[ai]];
  const moodOf = (ai: number): Mood => {
    if (!judged || !last?.pick) return "calm";
    return last.right.includes(ai) ? "happy" : last.fired.includes(ai) ? "sad" : "sweat";
  };
  const groups = groupsOf(topic, present);
  const firedNow = judged ? (last?.fired ?? []) : [];
  const gone = new Set(state.fired.filter((f) => !firedNow.includes(f.ai) || leaving).map((f) => f.ai));
  const remark = judged && last ? complaint(state, last) : null;

  function choose(pick: string | null) {
    setMoves([...moves, { topic: topic!.key, pick }]);
    setJudged(true);
  }

  function proceed() {
    sheet.current?.close();
    if (state.next) {
      slide(() => {
        setJudged(false);
        setLeaving(false);
      });
    } else if (state.winner === null) {
      setNobody(true);
    } else {
      onFinish(moves, faces);
    }
  }

  return (
    <section className="play">
      <ol className="roster">
        {game.ais.map((ai, i) => {
          const out = gone.has(i);
          const count = state.warnings[i];
          return (
            <li key={ai.id} className={out ? "out" : undefined}>
              <Crew kind={faces[i]} mood={out ? "sad" : moodOf(i)} box={out} />
              <span className="who">{out ? ai.name : nameOf(i)}</span>
              <span className="warnings" role="img" aria-label={out ? "해고됨" : `경고 ${count}번`}>
                {!out && Array.from({ length: WARNING_LIMIT }, (_, n) => <i key={n} className={n < count ? "on" : undefined} />)}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="slide">
        <h2 ref={heading} tabIndex={-1}>
          {topic.question}
        </h2>
        <SourceLine live={live} week={period} categoryKey={topic.categoryKey} categoryName={topic.categoryName} />
        <ul className="notes">
          {groups.map(({ brand, ais }) => {
            const picked = judged && last?.pick?.code === brand.code;
            return (
              <li key={brand.code}>
                <button
                  type="button"
                  className={`note${picked ? " picked" : judged ? " passed" : ""}`}
                  disabled={judged}
                  onClick={() => choose(brand.code)}
                >
                  <strong>{brand.name}</strong>
                  <span className="by">
                    {ais.map((ai) => (
                      <Crew key={ai} kind={faces[ai]} mood={moodOf(ai)} />
                    ))}
                    <span className="sr">{ais.map(nameOf).join(", ")}의 추천</span>
                  </span>
                  {picked && <span className="stamp">채택</span>}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="reaction" aria-live="polite">
          {!judged ? (
            <button type="button" className="quiet" onClick={() => choose(null)}>
              다 별로다
            </button>
          ) : (
            <>
              {remark ? (
                <p className="bubble">
                  <Crew kind={faces[remark.ai]} mood={firedNow.includes(remark.ai) ? "sad" : "sweat"} />
                  <span>{remark.text}</span>
                </p>
              ) : (
                <p className="bubble">
                  <span>회의실 공기가 차가워졌습니다. 경고는 없습니다.</span>
                </p>
              )}
              {firedNow.length > 0 ? (
                <button
                  type="button"
                  className="primary fire"
                  onClick={() => {
                    setLeaving(true);
                    sheet.current?.showModal();
                  }}
                >
                  {firedNow.length > 1 ? `${firedNow.length}명 해고하기` : `${nameOf(firedNow[0])} 해고하기`}
                </button>
              ) : (
                <button type="button" className="primary" onClick={proceed}>
                  {state.next ? "다음 질문" : state.winner === null ? "면담 끝내기" : "정규직 발표 보기"}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <dialog ref={sheet} className="farewell" aria-label="해고 통보" onCancel={(e) => e.preventDefault()}>
        <ul>
          {firedNow.map((ai) => {
            const why = lastMistake(state, ai);
            const order = state.fired.findIndex((f) => f.ai === ai);
            return (
              <li key={ai}>
                <Crew kind={faces[ai]} mood="sad" box />
                <div>
                  <h3>
                    {nameOf(ai)}의 정체는 <span className="nowrap">{game.ais[ai].name}</span>
                  </h3>
                  {why && (
                    <p className="why">
                      해고 사유: {why.label} 물었더니 {why.brand ? `“${why.brand}”` : "대답을 못 함"}
                    </p>
                  )}
                  <p>“{farewell(order)}”</p>
                </div>
              </li>
            );
          })}
        </ul>
        <button type="button" className="primary" onClick={proceed}>
          {state.next ? "다음 질문" : state.winner === null ? "면담 끝내기" : "정규직 발표 보기"}
        </button>
      </dialog>
    </section>
  );
}
