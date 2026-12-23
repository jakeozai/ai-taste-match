import { rate, type Game, type GameBrand, type GameTopic } from "./engine";

/** 질문 하나에 AI 한 명이 낸 대표 답. said번 / trials번 중 */
export type AnswerLine = {
  ai: number;
  brand: GameBrand | null;
  said: number;
  trials: number;
  /** 0~100. 같은 질문을 여러 번 했을 때 이 답을 말한 비율 */
  percent: number;
};

const lineOf = (topic: GameTopic, ai: number): AnswerLine => {
  const brand = topic.brands[topic.answer[ai]] ?? null;
  return {
    ai,
    brand,
    said: brand ? brand.mentions[ai] : 0,
    trials: topic.trials[ai],
    percent: brand ? Math.round(rate(topic, brand, ai) * 100) : 0,
  };
};

/** 면접 기록: 한 질문에 여섯 AI가 낸 답 */
export function questionRecord(game: Game, topic: GameTopic) {
  const lines = game.ais.map((_, ai) => lineOf(topic, ai));
  const answered = lines.filter((l) => l.brand);
  const split = new Set(answered.map((l) => l.brand!.code)).size;
  return { lines, answered: answered.length, split };
}

/** 이력서: AI 한 명이 질문마다 낸 답과, 같은 답을 낸 다른 AI */
export function aiResume(game: Game, ai: number) {
  const rows = game.topics.map((topic) => {
    const line = lineOf(topic, ai);
    const same = line.brand
      ? game.ais.flatMap((_, other) =>
          other !== ai && topic.brands[topic.answer[other]]?.code === line.brand!.code ? [other] : [],
        )
      : [];
    return { topic, ...line, same };
  });
  const answered = rows.filter((r) => r.brand);
  return {
    rows,
    answered: answered.length,
    /** 다른 AI 누구와도 답이 겹치지 않은 질문 */
    alone: answered.filter((r) => r.same.length === 0),
    /** 같은 질문을 여러 번 해도 80% 이상 같은 답을 한 질문 */
    firm: answered.filter((r) => r.percent >= 80),
  };
}
