import type { Game, GameBrand, GameTopic, Move } from "./engine";
import { topicKey } from "./topics";
import type { MatrixRow, Topic } from "./types";

/** 한 판에 나오는 AI 수. GenRank가 더 많이 재면 가중치가 큰 순서로 씁니다. */
export const CREW_SIZE = 6;

const mentionsOf = (row: MatrixRow, id: string) => row.cells.find((c) => c.model_id === id)?.mentions ?? 0;

/** 언급 횟수 데이터를 게임에 필요한 만큼만 줄입니다. AI마다 가장 자주 말한 브랜드가 그 AI의 답입니다. */
export function buildGame(topics: Topic[]): Game {
  const surfaces = new Map<string, { id: string; name: string; weight: number }>();
  for (const t of topics) {
    for (const s of t.matrix.surfaces) {
      if (s.role === "scored" && !surfaces.has(s.model_id)) {
        surfaces.set(s.model_id, { id: s.model_id, name: s.name, weight: s.weight });
      }
    }
  }
  const ais = [...surfaces.values()].sort((a, b) => b.weight - a.weight).slice(0, CREW_SIZE);

  const gameTopics = topics.map((t): GameTopic => {
    const rows = [...t.matrix.rows].sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));
    const trials = ais.map((ai) => rows[0]?.cells.find((c) => c.model_id === ai.id)?.trials ?? 0);
    const picked: MatrixRow[] = [];
    const answer = ais.map((ai) => {
      // 횟수가 같으면 종합 순위가 높은 브랜드가 대표 답이 됩니다.
      const top = rows.reduce<MatrixRow | null>(
        (best, r) => (mentionsOf(r, ai.id) > (best ? mentionsOf(best, ai.id) : 0) ? r : best),
        null,
      );
      if (!top) return -1;
      if (!picked.includes(top)) picked.push(top);
      return picked.indexOf(top);
    });
    const brands: GameBrand[] = picked.map((r) => ({
      code: hash(r.id),
      name: r.name,
      ...(r.slug ? { slug: r.slug } : {}),
      mentions: ais.map((ai) => mentionsOf(r, ai.id)),
    }));
    return {
      key: topicKey(t.id),
      id: t.id,
      categoryKey: t.categoryKey,
      categoryName: t.categoryName,
      label: t.label,
      question: t.question,
      brands,
      trials,
      answer,
    };
  });

  return { ais: ais.map(({ id, name }) => ({ id, name })), topics: gameTopics };
}

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const HASH_LENGTH = 4;
const NONE = "----";

function hash(id: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  let out = "";
  for (let i = 0; i < HASH_LENGTH; i++) {
    out += DIGITS[h % 62];
    h = Math.floor(h / 62);
  }
  return out;
}

export type Save = {
  /** 측정 주의 월일. 예: 1213 */
  week: string;
  /** AI 번호 → 캐릭터 번호 */
  faces: number[];
  moves: Move[];
};

export const weekStamp = (toWeek: string) => toWeek.slice(5).replace("-", "") || "0000";

/** 결과를 서버에 저장하지 않으려고, 고른 답을 전부 주소에 담습니다. */
export function encodeSave({ week, faces, moves }: Save): string {
  return week + faces.join("") + moves.map((m) => m.topic + (m.pick ?? NONE)).join("");
}

export function decodeSave(value: string): Save | null {
  const head = 4 + CREW_SIZE;
  if (!/^[0-9]{4}[0-5]{6}([a-z](----|[0-9A-Za-z]{4})){1,10}$/.test(value)) return null;
  const faces = [...value.slice(4, head)].map(Number);
  if (new Set(faces).size !== CREW_SIZE) return null;
  const moves: Move[] = [];
  for (let i = head; i < value.length; i += 1 + HASH_LENGTH) {
    const pick = value.slice(i + 1, i + 1 + HASH_LENGTH);
    moves.push({ topic: value[i], pick: pick === NONE ? null : pick });
  }
  return { week: value.slice(0, 4), faces, moves };
}
