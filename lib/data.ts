import "server-only";
import { cache } from "react";
import { getCategories, getCitations, getMatrix, hasKey } from "./genrank";
import { sampleCitations, sampleDataset } from "./sample";
import { MIN_TOPICS, resolveTopics } from "./topics";
import type { Citations, Dataset, Topic } from "./types";

/** 분당 호출 한도(기본 10회, 공모전 등록 키 30회)에 걸리지 않게 네 개씩 나눠 부릅니다. */
async function inBatches<A, B>(items: A[], size: number, run: (item: A) => Promise<B>): Promise<B[]> {
  const out: B[] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(...(await Promise.all(items.slice(i, i + size).map(run))));
  }
  return out;
}

/**
 * 게임에 쓸 질문들의 데이터. 몇 개를 못 받아도 MIN_TOPICS개 이상이면 그대로 엽니다.
 * 그보다 적으면 오류를 던집니다. 이미 받은 응답은 캐시에 남아 다음 시도가 이어받습니다.
 */
export const getDataset = cache(async (): Promise<Dataset> => {
  if (!hasKey()) return sampleDataset();

  let lastError: unknown;
  const results = await inBatches(resolveTopics(await getCategories()), 4, async (spec): Promise<Topic | null> => {
    try {
      const matrix = await getMatrix(spec.categoryKey);
      return { id: spec.id, label: spec.label, question: spec.question, categoryKey: spec.categoryKey, categoryName: spec.categoryName, matrix };
    } catch (e) {
      lastError = e;
      return null;
    }
  });
  const topics = results.filter((t): t is Topic => t !== null);
  if (topics.length < MIN_TOPICS) {
    throw lastError ?? new Error(`질문에 맞는 GenRank 카테고리가 ${topics.length}개뿐입니다.`);
  }
  const windows = topics.flatMap((t) => (t.matrix.window ? [t.matrix.window] : []));
  return {
    topics,
    fromWeek: windows.map((w) => w.from_week).sort()[0] ?? "",
    toWeek: windows.map((w) => w.to_week).sort().at(-1) ?? "",
    sample: false,
  };
});

/** 출처 통계는 결과의 보조 정보라서, 받지 못한 분야는 빼고 보여 줍니다. */
export const getAllCitations = cache(async (topics: Topic[]): Promise<Citations[]> => {
  if (!hasKey()) return sampleCitations();
  const results = await inBatches(topics, 4, (t) =>
    getCitations(t.categoryKey).catch(() => null),
  );
  return results.filter((c): c is Citations => c !== null);
});
