/** GenRank API v2 응답 중 이 서비스가 쓰는 필드만 적었습니다. https://www.genrank.com/data/api */
export type GenRankCategory = {
  key: string;
  name_ko: string;
  geo_mode: string;
  questions: number;
  brands: number;
};

export type MatrixSurface = { model_id: string; name: string; role: string; weight: number };
export type MatrixRow = {
  id: string;
  /** GenRank 브랜드 페이지 주소에 쓰는 값. https://www.genrank.com/ko-kr/e/{slug} */
  slug?: string;
  name: string;
  rank: number | null;
  cells: { model_id: string; trials: number; mentions: number }[];
};
export type Matrix = {
  category: { key: string; name_ko: string };
  window: { from_week: string; to_week: string } | null;
  surfaces: MatrixSurface[];
  rows: MatrixRow[];
};

export type Citations = {
  week_start: string | null;
  answers: { model_id: string; asked: number; answers: number; cited_answers: number }[];
  types: { type: string; by_model: { model_id: string; responses: number; answers: number }[] }[];
};

/** 문항 하나에 필요한 데이터 묶음 */
export type Topic = {
  id: string;
  label: string;
  question: string;
  categoryKey: string;
  categoryName: string;
  matrix: Matrix;
};

export type Dataset = {
  topics: Topic[];
  fromWeek: string;
  toWeek: string;
  /** API 키가 없어 가상의 브랜드로 화면만 확인하는 상태 */
  sample: boolean;
};
