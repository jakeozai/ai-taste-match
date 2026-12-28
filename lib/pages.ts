import "server-only";
import { getDataset } from "./data";
import { buildGame } from "./game";
import { aiSlug, brandKey } from "./links";
import { aiResume, brandRecords, questionRecord } from "./records";
import { shortWeek } from "./site";
import { TOPIC_SPECS } from "./topics";

/** 질문 주소에 쓸 수 있는 이름들. 실제로 열리는지는 이번 주 데이터에 그 질문이 있는지에 달렸습니다. */
export const questionIds = () => TOPIC_SPECS.map((t) => t.id);

async function base() {
  const data = await getDataset();
  return { data, game: buildGame(data.topics), period: shortWeek(data.fromWeek, data.toWeek), live: !data.sample };
}

/** 면접 기록(/q/[id]). 이번 주 데이터에 없는 질문이면 null */
export async function loadQuestion(id: string) {
  const b = await base();
  const topic = b.game.topics.find((t) => t.id === id);
  if (!topic) return null;
  return { ...b, topic, record: questionRecord(b.game, topic) };
}

/** 이력서(/ai/[id]). 모르는 AI면 null */
export async function loadAi(slug: string) {
  const b = await base();
  const index = b.game.ais.findIndex((a) => aiSlug(a.id) === slug);
  if (index < 0) return null;
  return { ...b, index, ai: b.game.ais[index], resume: aiResume(b.game, index) };
}

/** 브랜드 기록(/b/[id]). 이번 주 어느 AI의 대표 답에도 없는 브랜드면 null */
export async function loadBrand(id: string) {
  const b = await base();
  const record = brandRecords(b.game).find((r) => brandKey(r.brand) === id);
  if (!record) return null;
  return { ...b, record };
}
