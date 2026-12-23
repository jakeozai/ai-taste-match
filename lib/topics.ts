import type { GenRankCategory } from "./types";

export type TopicSpec = {
  id: string;
  label: string;
  question: string;
  /** GenRank 카테고리 이름 후보. 앞에 있을수록 먼저 찾습니다. */
  names: string[];
};

/** 불러올 질문 수. 한 판은 보통 이보다 일찍 끝나고, 남은 AI의 답이 갈리는 질문부터 씁니다. */
export const TOPIC_COUNT = 16;
/** 이보다 적게 받으면 게임을 열지 않습니다. */
export const MIN_TOPICS = 10;

const KEYS = "abcdefghijklmnopqrstuvwxyz";

/** 공유 주소가 자리 번호를 쓰므로 순서를 바꾸지 말고 뒤에 추가하세요. */
export const TOPIC_SPECS: TopicSpec[] = [
  { id: "chicken", label: "치킨", question: "야근이다. 치킨 뭐 시킬까?", names: ["치킨", "치킨 프랜차이즈", "치킨 브랜드"] },
  { id: "coffee", label: "커피", question: "커피가 급하다. 어디 거 마실까?", names: ["커피 프랜차이즈", "카페 프랜차이즈", "커피 전문점", "카페", "커피"] },
  { id: "ramen", label: "라면", question: "라면 하나 끓일 건데, 뭐가 좋아?", names: ["라면"] },
  { id: "burger", label: "외식", question: "점심 어디서 먹을까?", names: ["외식 프랜차이즈", "햄버거", "버거"] },
  { id: "snack", label: "과자", question: "당 떨어졌다. 과자 뭐 먹지?", names: ["과자", "스낵", "젤리", "초콜릿"] },
  { id: "video", label: "영상 앱", question: "퇴근하고 뭘로 영상 볼까?", names: ["영상 스트리밍 앱", "영상 스트리밍", "OTT"] },
  { id: "shoes", label: "운동화", question: "운동화 하나 살 건데, 어디 거?", names: ["운동화", "스니커즈", "러닝화"] },
  { id: "sunscreen", label: "선크림", question: "선크림 다 썼다. 뭐 살까?", names: ["선크림", "자외선 차단제", "선케어", "스킨케어"] },
  { id: "earphone", label: "이어폰", question: "이어폰 또 잃어버렸다. 뭐 사지?", names: ["무선 이어폰", "이어폰", "이어폰·헤드폰", "헤드폰"] },
  { id: "laptop", label: "노트북", question: "노트북이 느리다. 뭘로 바꿀까?", names: ["노트북"] },
  { id: "shopping", label: "쇼핑 앱", question: "급하게 살 게 있다. 어느 앱?", names: ["쇼핑 앱", "온라인 쇼핑몰", "종합 쇼핑몰", "이커머스", "쇼핑"] },
  { id: "bank", label: "은행", question: "통장 하나 만들 건데, 어느 은행?", names: ["은행", "인터넷 은행", "은행 앱"] },
  { id: "delivery", label: "배달 앱", question: "밥하기 싫다. 배달은 어느 앱?", names: ["배달 앱", "음식 배달"] },
  { id: "pizza", label: "피자", question: "회식은 피자다. 어디서 시켜?", names: ["피자", "피자 프랜차이즈"] },
  { id: "beer", label: "맥주", question: "퇴근했다. 맥주 뭐 마실까?", names: ["맥주"] },
  { id: "music", label: "음악 앱", question: "노래 들을 앱 하나만 골라봐.", names: ["음악 스트리밍 앱", "음악 스트리밍"] },
  { id: "phone", label: "스마트폰", question: "폰 액정이 나갔다. 뭘로 바꾸지?", names: ["스마트폰"] },
  { id: "fridge", label: "냉장고", question: "냉장고가 죽었다. 뭐 살까?", names: ["냉장고", "김치냉장고"] },
  { id: "travel", label: "여행 앱", question: "드디어 휴가다. 숙소 어디서 잡지?", names: ["숙박 예약 앱", "여행 예약", "숙소 예약"] },
  { id: "shampoo", label: "샴푸", question: "샴푸 다 썼다. 뭐 살까?", names: ["샴푸"] },
];

export const topicKey = (id: string) => KEYS[TOPIC_SPECS.findIndex((t) => t.id === id)];

const MIN_BRANDS = 6;

const squash = (s: string) => s.replace(/[\s·,/]/g, "").toLowerCase();

export type ResolvedTopic = TopicSpec & { categoryKey: string; categoryName: string };

/** 이름이 정확히 같은 카테고리를 먼저, 없으면 이름에 포함된 카테고리 중 브랜드가 많은 것을 고릅니다. */
export function resolveTopics(categories: GenRankCategory[], count = TOPIC_COUNT): ResolvedTopic[] {
  const usable = categories.filter((c) => c.questions > 0 && c.brands >= MIN_BRANDS);
  const used = new Set<string>();
  const resolved: ResolvedTopic[] = [];

  for (const spec of TOPIC_SPECS) {
    if (resolved.length === count) break;
    const hit = findCategory(spec.names, usable, used);
    if (!hit) continue;
    used.add(hit.key);
    resolved.push({ ...spec, categoryKey: hit.key, categoryName: hit.name_ko });
  }
  return resolved;
}

function findCategory(names: string[], categories: GenRankCategory[], used: Set<string>) {
  const free = categories.filter((c) => !used.has(c.key));
  for (const name of names) {
    const exact = free.find((c) => squash(c.name_ko) === squash(name));
    if (exact) return exact;
  }
  for (const name of names) {
    const partial = free
      .filter((c) => squash(c.name_ko).includes(squash(name)))
      .sort((a, b) => b.brands - a.brands)[0];
    if (partial) return partial;
  }
  return null;
}
