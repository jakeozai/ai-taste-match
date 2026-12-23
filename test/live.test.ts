import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAllCitations, getDataset } from "../lib/data";
import { groupsOf, play, type Move } from "../lib/engine";
import { buildGame } from "../lib/game";
import { sourceShares } from "../lib/sources";
import { TOPIC_SPECS } from "../lib/topics";

/** GenRank API v2 문서의 필드 구조를 따라 만든 가짜 서버. 숫자와 브랜드는 지어낸 값입니다. */
const MODELS = ["ChatGPT", "Claude", "Gemini", "네이버 AI 브리핑", "네이버 AI탭", "구글 AI 개요"];
const calls: { url: URL; auth: string | null }[] = [];
let failOn: (url: URL) => { status: number; code: string } | null = () => null;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  calls.length = 0;
  failOn = () => null;
  vi.stubEnv("GENRANK_API_KEY", "grk_test");
  vi.stubGlobal("fetch", async (input: string, init: RequestInit) => {
    const url = new URL(input);
    calls.push({ url, auth: new Headers(init.headers).get("authorization") });
    const fail = failOn(url);
    if (fail) return json({ error: "x", code: fail.code }, fail.status);
    if (url.pathname.endsWith("/categories")) {
      return json({
        total: TOPIC_SPECS.length,
        categories: TOPIC_SPECS.map((s, i) => ({ key: `c-${i}`, name_ko: s.names[0], geo_mode: "country", questions: 9, brands: 40 })),
      });
    }
    const key = url.pathname.split("/").at(-2)!;
    if (url.pathname.endsWith("/matrix")) {
      return json({
        category: { key, name_ko: key },
        window: { from_week: "2026-11-22", to_week: "2026-12-13" },
        surfaces: MODELS.map((name, i) => ({ model_id: `m${i}`, name, role: "scored", weight: 0.16 })),
        rows: Array.from({ length: 12 }, (_, r) => ({
          id: `${key}-e${r}`, slug: `e${r}`, name: `브랜드${r}`, rank: r + 1, pinned: false,
          cells: MODELS.map((_, m) => ({ model_id: `m${m}`, trials: 36, mentions: r === (m * (Number(key.slice(2)) + 1)) % 4 ? 30 - m : 12 - r })),
          total: { trials: 216, mentions: 0 },
        })),
      });
    }
    return json({
      week_start: "2026-12-13", weeks: [],
      answers: MODELS.map((_, i) => ({ model_id: `m${i}`, asked: 50, answers: 40, cited_answers: 30 })),
      types: [{ type: "media", by_model: MODELS.map((_, i) => ({ model_id: `m${i}`, responses: 10 + i, questions: 3, answers: 40 })) }],
      domains: [],
    });
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("실제 API 형태의 응답", () => {
  it("질문 16개로 한 판을 끝내고, 호출은 33회를 넘지 않는다", async () => {
    const data = await getDataset();
    expect(data).toMatchObject({ sample: false, fromWeek: "2026-11-22", toWeek: "2026-12-13" });
    const game = buildGame(data.topics);
    expect(game.topics).toHaveLength(16);
    expect(game.ais.map((a) => a.name)).toEqual(MODELS);
    // 원본 링크에 쓰는 카테고리 키와 브랜드 slug가 게임 데이터까지 넘어온다
    expect(game.topics.every((t) => t.categoryKey?.startsWith("c-"))).toBe(true);
    expect(game.topics.flatMap((t) => t.brands).every((b) => /^e\d+$/.test(b.slug ?? ""))).toBe(true);

    const moves: Move[] = [];
    let state = play(game, moves);
    while (state.next) {
      moves.push({ topic: state.next.key, pick: groupsOf(state.next, state.alive)[0].brand.code });
      state = play(game, moves);
    }
    expect(state.winner).not.toBeNull();
    expect(sourceShares(await getAllCitations(data.topics), game.ais[state.winner!].id)[0].label).toBe("언론");

    expect(calls.length).toBeLessThanOrEqual(33);
    expect(calls.every((c) => c.auth === "Bearer grk_test" && c.url.searchParams.get("language") === "ko")).toBe(true);
  });

  it("질문 몇 개를 못 받아도 나머지로 연다", async () => {
    failOn = (u) => (/c-[36]\/matrix/.test(u.pathname) ? { status: 503, code: "UNAVAILABLE" } : null);
    expect((await getDataset()).topics).toHaveLength(14);
  });

  it("너무 많이 못 받으면 가상 데이터로 바꾸지 않고 오류를 낸다", async () => {
    failOn = (u) => (u.pathname.endsWith("/matrix") ? { status: 429, code: "RATE_LIMITED" } : null);
    await expect(getDataset()).rejects.toMatchObject({ status: 429, code: "RATE_LIMITED" });
  });

  it("출처 통계만 실패하면 그 분야를 빼고 보여 준다", async () => {
    const data = await getDataset();
    failOn = (u) => (u.pathname.includes("c-1/citations") ? { status: 503, code: "UNAVAILABLE" } : null);
    expect(await getAllCitations(data.topics)).toHaveLength(15);
  });
});
