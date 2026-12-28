/** GenRank 원본 페이지 주소와 이 사이트 안의 주소를 만듭니다. */
export const GENRANK_HOME = "https://www.genrank.com/ko-kr";

export const categoryUrl = (key: string) => `${GENRANK_HOME}/c/${encodeURIComponent(key)}`;
export const brandUrl = (slug: string) => `${GENRANK_HOME}/e/${encodeURIComponent(slug)}`;

/** AI의 model_id(예: openai/chatgpt)를 주소에 쓸 수 있게 바꿉니다. */
export const aiSlug = (modelId: string) =>
  modelId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "ai";

export const questionPath = (topicId: string) => `/q/${topicId}`;
export const aiPath = (modelId: string) => `/ai/${aiSlug(modelId)}`;

/** 브랜드 주소용 이름: GenRank slug가 있으면 그것을, 가상 데이터면 게임 코드를 씁니다. */
export const brandKey = (brand: { slug?: string; code: string }) => brand.slug ?? brand.code;
export const brandPath = (brand: { slug?: string; code: string }) => `/b/${encodeURIComponent(brandKey(brand))}`;
