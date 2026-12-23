import type { Citations } from "./types";

export const SOURCE_LABELS: Record<string, string> = {
  portal: "포털",
  social: "SNS",
  community: "블로그·커뮤니티",
  directory: "업체 목록",
  shopping: "쇼핑몰",
  media: "언론",
  reference: "백과·사전",
  public: "공공기관",
  other: "그 밖의 사이트",
};

export type SourceShare = { type: string; label: string; mine: number; others: number };

/**
 * 답변 중 그 유형의 사이트를 인용한 비율(responses ÷ answers).
 * "나머지 평균"은 다른 AI의 비율을 똑같은 무게로 평균한 값입니다.
 */
export function sourceShares(all: Citations[], modelId: string): SourceShare[] {
  const answers = new Map<string, number>();
  const responses = new Map<string, Map<string, number>>();
  for (const c of all) {
    for (const a of c.answers) answers.set(a.model_id, (answers.get(a.model_id) ?? 0) + a.answers);
    for (const t of c.types) {
      const byModel = responses.get(t.type) ?? new Map<string, number>();
      for (const m of t.by_model) byModel.set(m.model_id, (byModel.get(m.model_id) ?? 0) + m.responses);
      responses.set(t.type, byModel);
    }
  }
  if (!answers.get(modelId)) return [];
  const others = [...answers].filter(([id, n]) => id !== modelId && n > 0).map(([id]) => id);

  return [...responses]
    .map(([type, byModel]) => {
      const share = (id: string) => (byModel.get(id) ?? 0) / answers.get(id)!;
      return {
        type,
        label: SOURCE_LABELS[type] ?? type,
        mine: Math.round(share(modelId) * 100),
        others: others.length
          ? Math.round((others.reduce((s, id) => s + share(id), 0) / others.length) * 100)
          : 0,
      };
    })
    .filter((s) => s.mine > 0)
    .sort((a, b) => b.mine - a.mine)
    .slice(0, 4);
}
