import { describe, expect, it } from "vitest";
import { groupsOf, lastMistake, MAX_ROUNDS, play, type Game, type GameTopic, type Move } from "../lib/engine";
import { buildGame, decodeSave, encodeSave, weekStamp } from "../lib/game";
import { eul, neun } from "../lib/josa";
import { complaint } from "../lib/lines";
import { sampleCitations, sampleDataset } from "../lib/sample";
import { sourceShares } from "../lib/sources";
import { resolveTopics, TOPIC_COUNT, TOPIC_SPECS } from "../lib/topics";
import type { GenRankCategory } from "../lib/types";

/** answers: AI마다 고른 브랜드 번호 */
const topic = (key: string, answers: number[], mentions = 30): GameTopic => ({
  key, label: key, question: "?",
  brands: [...new Set(answers)].sort().map((b) => ({ code: `b${b}xx`, name: `브랜드${b}`, mentions: answers.map((a) => (a === b ? mentions : 5)) })),
  trials: answers.map(() => 40),
  answer: answers.map((a) => [...new Set(answers)].sort().indexOf(a)),
});
const game = (topics: GameTopic[], n = 3): Game => ({ ais: Array.from({ length: n }, (_, i) => ({ id: `m${i}`, name: `AI${i}` })), topics });
const pick = (t: string, b: number): Move => ({ topic: t, pick: `b${b}xx` });

describe("해고 규칙", () => {
  const g = game("abcdef".split("").map((k) => topic(k, [0, 1, 1])));

  it("채택되지 않은 AI만 경고를 받고, 세 번째에 해고된다", () => {
    const two = play(g, [pick("a", 0), pick("b", 0)]);
    expect(two.warnings).toEqual([0, 2, 2]);
    expect(two.alive).toEqual([0, 1, 2]);
    const three = play(g, [pick("a", 0), pick("b", 0), pick("c", 0)]);
    expect(three.fired.map((f) => f.ai)).toEqual([1, 2]);
    expect(three).toMatchObject({ winner: 0, next: null, tieBroken: false });
    expect(lastMistake(three, 1)).toEqual({ label: "c", brand: "브랜드1" });
  });

  it("다 별로를 누르면 아무도 경고를 받지 않는다", () => {
    const s = play(g, [{ topic: "a", pick: null }]);
    expect(s.warnings).toEqual([0, 0, 0]);
    expect(s.next?.key).toBe("b");
  });

  it("전부 거절해도 정규직을 억지로 만들지 않는다", () => {
    const s = play(g, "abcdef".split("").map((t) => ({ topic: t, pick: null })));
    expect(s).toMatchObject({ next: null, winner: null, leader: null });
  });

  it("한꺼번에 모두 해고될 상황이면 한 명은 남긴다", () => {
    // 세 AI가 돌아가며 맞혀 경고가 2번씩 쌓인 뒤, 아무도 맞히지 못한 답이 채택되는 경우
    const g2 = game([topic("a", [0, 1, 1]), topic("b", [1, 0, 1]), topic("c", [1, 1, 0]), topic("d", [0, 1, 2])]);
    g2.topics[3].brands.push({ code: "zzzz", name: "다른 답", mentions: [1, 9, 1] });
    const s = play(g2, [pick("a", 0), pick("b", 0), pick("c", 0), { topic: "d", pick: "zzzz" }]);
    expect(s.alive).toEqual([1]);
    expect(s.winner).toBe(1);
  });

  it("남은 AI의 답이 더 갈리지 않으면 채택 횟수로 정한다", () => {
    const s = play(game([topic("a", [0, 0, 1])]), [pick("a", 0)]);
    expect(s).toMatchObject({ next: null, winner: 0, tieBroken: true });
  });

  it("다음 질문은 남은 AI의 답이 갈리는 것만 나온다", () => {
    const s = play(game([topic("a", [0, 1, 1]), topic("b", [0, 0, 0]), topic("c", [0, 1, 0])]), [pick("a", 1)]);
    expect(s.next?.key).toBe("c");
  });

  it("같은 질문이나 모르는 질문이 섞인 주소는 그 부분을 무시한다", () => {
    expect(play(g, [pick("a", 0), pick("a", 0), pick("z", 0)]).rounds).toHaveLength(1);
  });
});

describe("가상 데이터로 끝까지", () => {
  const data = sampleDataset();
  const g = buildGame(data.topics);

  it("AI의 답은 그 AI가 가장 자주 말한 브랜드다", () => {
    data.topics.forEach((t, i) => {
      g.ais.forEach((ai, a) => {
        const most = Math.max(...t.matrix.rows.map((r) => r.cells.find((c) => c.model_id === ai.id)!.mentions));
        expect(g.topics[i].brands[g.topics[i].answer[a]].mentions[a]).toBe(most);
      });
    });
  });

  it("어떻게 골라도 정규직 한 명으로 끝나고, 주소로 같은 결과가 나온다", () => {
    for (let seed = 0; seed < 200; seed++) {
      const moves: Move[] = [];
      let s = play(g, moves);
      while (s.next) {
        const options = groupsOf(s.next, s.alive);
        moves.push({ topic: s.next.key, pick: options[(seed * 7 + moves.length * 3) % options.length].brand.code });
        s = play(g, moves);
      }
      expect(moves.length).toBeLessThanOrEqual(MAX_ROUNDS);
      expect(s.winner).not.toBeNull();
      const save = { week: weekStamp(data.toWeek), faces: [3, 1, 0, 5, 4, 2], moves };
      expect(decodeSave(encodeSave(save))).toEqual(save);
    }
  });

  it("대사에 나오는 횟수는 데이터와 같다", () => {
    const s0 = play(g, []);
    const s = play(g, [{ topic: s0.next!.key, pick: groupsOf(s0.next!, s0.alive)[0].brand.code }]);
    const line = complaint(s, s.rounds[0])!;
    const brand = s.rounds[0].topic.brands[s.rounds[0].topic.answer[line.ai]];
    expect(line.text).toContain(brand.name);
    for (const n of line.text.match(/\d+번/g) ?? []) expect([brand.mentions[line.ai], 48]).toContain(parseInt(n));
  });
});

describe("주소, 카테고리, 조사", () => {
  it("틀린 주소는 거절한다", () => {
    for (const bad of ["", "1213", "1213012345", "1213001234aABCD", "1213012345aAB<D", "1213012345aABC"]) expect(decodeSave(bad)).toBeNull();
    expect(decodeSave("1213012345aABCDb----")?.moves).toEqual([{ topic: "a", pick: "ABCD" }, { topic: "b", pick: null }]);
  });
  const cat = (key: string, name_ko: string, brands = 30): GenRankCategory => ({ key, name_ko, geo_mode: "country", questions: 5, brands });
  it("이름이 같은 카테고리를 먼저, 없으면 포함된 것 중 브랜드가 많은 것을 고른다", () => {
    const r = resolveTopics([cat("a", "수제 치킨", 90), cat("b", "치킨", 10), cat("c", "컵 라면", 5), cat("d", "봉지라면", 20)], 2);
    expect(r.map((x) => [x.id, x.categoryKey])).toEqual([["chicken", "b"], ["ramen", "d"]]);
  });
  it("같은 카테고리를 두 질문에 쓰지 않는다", () => {
    const r = resolveTopics(TOPIC_SPECS.map((s, i) => cat(`k${i}`, s.names[0])));
    expect(new Set(r.map((x) => x.categoryKey)).size).toBe(TOPIC_COUNT);
  });
  it("인용 비율은 많은 순서로 나온다", () => {
    const m = sourceShares(sampleCitations(), "sample/1").map((x) => x.mine);
    expect(m).toEqual([...m].sort((a, b) => b - a));
  });
  it("받침에 맞는 조사를 붙인다", () => {
    expect([eul("Claude"), eul("네이버 AI탭"), neun("네이버 AI 브리핑"), neun("ChatGPT")]).toEqual(["Claude를", "네이버 AI탭을", "네이버 AI 브리핑은", "ChatGPT는"]);
  });
});
