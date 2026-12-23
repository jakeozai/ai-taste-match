/**
 * "입맛 안 맞는 AI 해고하기" 규칙.
 * 질문마다 남은 AI가 자기 대표 답(최근 4주 동안 가장 자주 말한 브랜드)을 내고, 사장이 하나를 채택합니다.
 * 채택되지 않은 AI는 경고 1회, 경고가 3회면 해고입니다. 마지막 한 명이 정규직이 됩니다.
 */
export const WARNING_LIMIT = 3;
export const MAX_ROUNDS = 10;

export type GameBrand = {
  code: string;
  name: string;
  /** GenRank 브랜드 페이지 주소용. 가상 데이터에는 없습니다. */
  slug?: string;
  /** AI 순서대로, 이 브랜드를 말한 답변 수 */
  mentions: number[];
};
export type GameTopic = {
  /** 공유 주소에 들어가는 한 글자 */
  key: string;
  /** 질문 주소(/q/{id})에 쓰는 이름. 예: chicken */
  id?: string;
  /** GenRank 카테고리 */
  categoryKey?: string;
  categoryName?: string;
  label: string;
  question: string;
  brands: GameBrand[];
  /** AI 순서대로, 답변 수 */
  trials: number[];
  /** AI 순서대로, 대표 답의 brands 번호. 답이 없으면 -1 */
  answer: number[];
};
export type Game = { ais: { id: string; name: string }[]; topics: GameTopic[] };

/** pick이 null이면 "다 별로" */
export type Move = { topic: string; pick: string | null };

export type Round = {
  topic: GameTopic;
  pick: GameBrand | null;
  right: number[];
  wrong: number[];
  fired: number[];
};
export type State = {
  rounds: Round[];
  warnings: number[];
  /** 남은 AI 번호 */
  alive: number[];
  /** 해고된 순서 */
  fired: { ai: number; round: number }[];
  next: GameTopic | null;
  winner: number | null;
  /** 지금까지 가장 잘 맞은 AI. 아직 한 번도 채택하지 않았으면 null */
  leader: number | null;
  /** 질문이 떨어져 언급 횟수로 가렸는지 */
  tieBroken: boolean;
};

export function groupsOf(topic: GameTopic, ais: number[]): { brand: GameBrand; ais: number[] }[] {
  const groups = new Map<number, number[]>();
  for (const ai of ais) {
    const b = topic.answer[ai];
    if (b >= 0) groups.set(b, [...(groups.get(b) ?? []), ai]);
  }
  return [...groups].map(([b, members]) => ({ brand: topic.brands[b], ais: members }));
}

export function rate(topic: GameTopic, brand: GameBrand, ai: number): number {
  return topic.trials[ai] > 0 ? brand.mentions[ai] / topic.trials[ai] : 0;
}

/** 남은 AI의 답이 갈리는 질문 중, 한쪽으로 덜 쏠린 것을 고릅니다. 첫 질문은 목록에서 가장 앞에 있는 것입니다. */
function nextTopic(game: Game, used: Set<string>, alive: number[]): GameTopic | null {
  const usable = game.topics.filter((t) => !used.has(t.key) && groupsOf(t, alive).length >= 2);
  if (usable.length === 0) return null;
  if (used.size === 0) return usable[0];
  const lopsided = (t: GameTopic) => {
    const groups = groupsOf(t, alive);
    // 보기가 많으면 한 번에 너무 많이 경고를 받아 게임이 금방 끝납니다.
    return Math.max(...groups.map((g) => g.ais.length)) + Math.max(0, groups.length - 3) * 2;
  };
  return [...usable].sort((a, b) => lopsided(a) - lopsided(b))[0];
}

export function play(game: Game, moves: Move[]): State {
  let alive = game.ais.map((_, i) => i);
  const warnings = game.ais.map(() => 0);
  const rounds: Round[] = [];
  const fired: State["fired"] = [];
  const used = new Set<string>();
  const affinity = (ai: number) =>
    rounds.reduce((sum, r) => sum + (r.pick ? rate(r.topic, r.pick, ai) : 0), 0);
  const agreed = (ai: number) => rounds.filter((r) => r.right.includes(ai)).length;
  const best = (ais: number[]) =>
    [...ais].sort((a, b) => agreed(b) - agreed(a) || affinity(b) - affinity(a) || a - b)[0];

  for (const move of moves) {
    if (alive.length === 1) break;
    const topic = game.topics.find((t) => t.key === move.topic);
    if (!topic || used.has(topic.key)) continue;
    const pick = topic.brands.find((b) => b.code === move.pick) ?? null;
    // 데이터가 바뀌어 채택한 브랜드가 사라졌으면 그 질문은 건너뜁니다.
    if (move.pick !== null && !pick) continue;
    used.add(topic.key);

    const says = (ai: number) => topic.brands[topic.answer[ai]]?.code;
    const right = pick ? alive.filter((ai) => says(ai) === pick.code) : [];
    const wrong = pick ? alive.filter((ai) => says(ai) !== pick.code) : [];
    const round: Round = { topic, pick, right, wrong, fired: [] };
    rounds.push(round);
    for (const ai of wrong) warnings[ai] += 1;

    let out = wrong.filter((ai) => warnings[ai] >= WARNING_LIMIT);
    // 한꺼번에 모두 해고될 상황이면 가장 잘 맞았던 한 명은 남깁니다.
    if (out.length === alive.length) out = out.filter((ai) => ai !== best(alive));
    round.fired = out;
    for (const ai of out) fired.push({ ai, round: rounds.length - 1 });
    alive = alive.filter((ai) => !out.includes(ai));
  }

  const next = alive.length > 1 && rounds.length < MAX_ROUNDS ? nextTopic(game, used, alive) : null;
  const judged = rounds.some((r) => r.pick);
  return {
    rounds,
    warnings,
    alive,
    fired,
    next,
    winner: next || !judged ? null : best(alive),
    leader: judged ? best(alive) : null,
    tieBroken: !next && alive.length > 1,
  };
}

export const agreements = (state: State, ai: number) => state.rounds.filter((r) => r.right.includes(ai));

/** 해고 사유로 쓸 답: 마지막으로 어긋난 질문과 그때의 답 */
export function lastMistake(state: State, ai: number) {
  const round = [...state.rounds].reverse().find((r) => r.wrong.includes(ai));
  if (!round) return null;
  const brand = round.topic.brands[round.topic.answer[ai]] ?? null;
  return { label: round.topic.label, brand: brand?.name ?? null };
}
