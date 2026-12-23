import "server-only";
import { getDataset } from "@/lib/data";
import { play } from "@/lib/engine";
import { buildGame, decodeSave, weekStamp } from "@/lib/game";

/** 주소에 담긴 선택으로 판을 다시 돌립니다. 정규직이 정해지지 않은 주소면 null */
export async function loadResult(code: string) {
  const save = decodeSave(code);
  if (!save) return null;
  const data = await getDataset();
  const game = buildGame(data.topics);
  const state = play(game, save.moves);
  const outdated = save.week !== weekStamp(data.toWeek);
  // 이번 주 주소인데 판이 끝나지 않았으면 잘못된 주소입니다. 지난주 주소는 남은 AI 중 가장 잘 맞는 쪽을 보여 줍니다.
  if (state.next && !outdated) return null;
  const winner = state.leader;
  if (winner === null) return null;
  return { game, state: { ...state, winner }, faces: save.faces, hero: game.ais[winner], outdated };
}
