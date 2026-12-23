import "server-only";
import type { Citations, GenRankCategory, Matrix } from "./types";

const BASE = "https://www.genrank.com/api/v2";
/** 순위는 주 1회 바뀌므로 하루에 한 번만 새로 받습니다. 하루 호출은 최대 33회(목록 1 + 언급 16 + 출처 16)입니다. */
const REVALIDATE_SECONDS = 60 * 60 * 24;

export class GenRankError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`GenRank API ${status} ${code}`);
  }
}

export const hasKey = () => Boolean(process.env.GENRANK_API_KEY);

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = `${BASE}${path}?${new URLSearchParams({ language: "ko", ...params })}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.GENRANK_API_KEY}` },
    cache: "force-cache",
    next: { revalidate: REVALIDATE_SECONDS, tags: ["genrank"] },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { code?: string } | null;
    throw new GenRankError(res.status, body?.code ?? "UNKNOWN");
  }
  return res.json() as Promise<T>;
}

export const getCategories = () =>
  get<{ categories: GenRankCategory[] }>("/categories").then((r) => r.categories);

export const getMatrix = (key: string) =>
  get<Matrix>(`/categories/${encodeURIComponent(key)}/matrix`, { limit: "50" });

export const getCitations = (key: string) =>
  get<Citations>(`/categories/${encodeURIComponent(key)}/citations`, { limit: "1", urls: "0" });
