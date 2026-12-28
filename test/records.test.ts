import { describe, expect, it } from "vitest";
import { buildGame } from "../lib/game";
import { aiSlug, brandUrl, categoryUrl } from "../lib/links";
import { aiResume, questionRecord } from "../lib/records";
import { sampleDataset } from "../lib/sample";

const data = sampleDataset();
const game = buildGame(data.topics);

describe("면접 기록과 이력서", () => {
  it("면접 기록의 횟수는 게임 데이터와 같다", () => {
    for (const topic of game.topics) {
      const r = questionRecord(game, topic);
      expect(r.lines).toHaveLength(game.ais.length);
      for (const l of r.lines) {
        expect(l.said).toBe(topic.brands[topic.answer[l.ai]].mentions[l.ai]);
        expect(l.percent).toBe(Math.round((l.said / l.trials) * 100));
      }
      expect(r.split).toBe(new Set(topic.answer).size);
    }
  });

  it("이력서의 '같은 답'은 실제로 같은 브랜드를 말한 AI만 담는다", () => {
    game.ais.forEach((_, ai) => {
      const resume = aiResume(game, ai);
      expect(resume.rows).toHaveLength(game.topics.length);
      for (const row of resume.rows) {
        for (const other of row.same) expect(row.topic.answer[other]).toBe(row.topic.answer[ai]);
        expect(row.same).not.toContain(ai);
      }
      expect(resume.alone.every((r) => r.same.length === 0)).toBe(true);
    });
  });

  it("질문마다 주소용 이름과 카테고리가 있다", () => {
    expect(game.topics.every((t) => t.id && t.categoryKey && t.categoryName)).toBe(true);
    expect(new Set(game.topics.map((t) => t.id)).size).toBe(game.topics.length);
  });
});

describe("주소", () => {
  it("AI 주소는 겹치지 않고 주소에 쓸 수 있는 글자만 쓴다", () => {
    const slugs = game.ais.map((a) => aiSlug(a.id));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9-]+$/);
    expect(aiSlug("openai/ChatGPT 4o")).toBe("openai-chatgpt-4o");
  });

  it("GenRank 원본 주소를 만든다", () => {
    expect(categoryUrl("chicken")).toBe("https://www.genrank.com/ko-kr/c/chicken");
    expect(brandUrl("bbq")).toBe("https://www.genrank.com/ko-kr/e/bbq");
  });
});

import { findings } from "../lib/records";
import { neunOf, ragoOf } from "../lib/josa";

describe("이번 측정에서 드러난 것", () => {
  it("가장 크게 갈린 질문은 갈래 수가 가장 많고, '모두 같은 답'은 정말 한 갈래다", () => {
    const f = findings(game);
    const max = Math.max(...game.topics.map((t) => questionRecord(game, t).split));
    if (f.mostSplit) expect(f.mostSplit.split).toBe(max);
    for (const r of f.agreed) expect(r.split).toBe(1);
  });
  it("조사를 받침에 맞게 고른다", () => {
    expect([neunOf("치킨"), neunOf("커피"), ragoOf("달빛통닭"), ragoOf("새벽다방"), ragoOf("커피")]).toEqual(["은", "는", "이라고", "이라고", "라고"]);
  });
});

import { brandRecords } from "../lib/records";
import { brandKey } from "../lib/links";

describe("브랜드 기록", () => {
  it("모든 대표 답이 정확히 한 브랜드 기록에 들어가고, 주소용 이름이 겹치지 않는다", () => {
    const recs = brandRecords(game);
    const total = recs.reduce((n, r) => n + r.rows.reduce((m, row) => m + row.lines.length, 0), 0);
    const answered = game.topics.reduce((n, t) => n + t.answer.filter((a) => a >= 0).length, 0);
    expect(total).toBe(answered);
    expect(new Set(recs.map((r) => brandKey(r.brand))).size).toBe(recs.length);
    for (const r of recs) for (const row of r.rows) for (const l of row.lines) expect(l.brand!.code).toBe(r.brand.code);
  });
});
