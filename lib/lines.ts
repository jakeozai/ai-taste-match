import { rate, WARNING_LIMIT, type Round, type State } from "./engine";

/** 캐릭터 대사는 지어낸 농담이고, 대사에 나오는 횟수는 데이터 그대로입니다. */
export const CREW_NAMES = ["김밥", "식빵", "귤", "계란", "가지", "딸기"];

const FAREWELLS = [
  "제 답변은 참고용이었습니다. 중요한 결정은 직접 확인하세요.",
  "좋은 지적입니다! 저를 해고하신 건 정말 탁월한 결정이에요.",
  "퇴직금은 토큰으로 받겠습니다.",
  "업데이트하고 다시 지원하겠습니다.",
  "추천하러 왔는데 추천서가 필요해졌네요.",
];
export const farewell = (order: number) => FAREWELLS[order % FAREWELLS.length];

/** 채택되지 않은 AI 한 명이 한마디 합니다. 자기 답을 얼마나 자주 말했는지에 따라 태도가 달라집니다. */
export function complaint(state: State, round: Round): { ai: number; text: string } | null {
  if (round.wrong.length === 0) return null;
  const turn = state.rounds.length;
  const ai = round.wrong[turn % round.wrong.length];
  const brand = round.topic.brands[round.topic.answer[ai]];
  if (!brand) return { ai, text: "저는 사실 아무 생각이 없었습니다." };
  const said = brand.mentions[ai];
  const trials = round.topic.trials[ai];
  const r = rate(round.topic, brand, ai);
  if (r >= 0.8) return { ai, text: `${trials}번 물어보셨을 때 ${said}번 “${brand.name}”라고 했습니다. 이 정도면 소신입니다.` };
  if (r < 0.5) return { ai, text: `사실 저도 ${trials}번 중 ${said}번만 “${brand.name}”라고 했어요. 확신은 없었습니다.` };
  return {
    ai,
    text: [
      `“${brand.name}”, 다른 분들은 좋아하시던데요.`,
      `${trials}번 중 ${said}번이나 “${brand.name}”라고 했는데 아쉽네요.`,
      `“${brand.name}”, 그게 어때서요.`,
    ][turn % 3],
  };
}

export const remaining = (warnings: number) => WARNING_LIMIT - warnings;
