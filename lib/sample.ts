import { TOPIC_COUNT, TOPIC_SPECS } from "./topics";
import type { Citations, Dataset, Matrix } from "./types";

/**
 * API 키 없이 화면을 확인하기 위한 가상 데이터입니다.
 * 브랜드 이름은 모두 지어낸 것이고, 숫자도 GenRank 측정값이 아닙니다.
 */
const SURFACES = ["ChatGPT", "네이버 AI 브리핑", "Claude", "Gemini", "네이버 AI탭", "구글 AI 개요"].map(
  (name, i) => ({ model_id: `sample/${i}`, name, role: "scored", weight: 0.24 - i * 0.02 }),
);
const TRIALS = 48;
const BRANDS: Record<string, string[]> = {
  chicken: ["달빛통닭", "꼬꼬반점", "바삭대장", "닭장수김씨", "후라이공방"],
  coffee: ["모퉁이커피", "새벽다방", "콩볶는집", "커피상회", "한모금"],
  ramen: ["얼큰면", "왕대접라면", "불난면", "순한맛연구소", "후루룩"],
  burger: ["든든한끼", "점심연구소", "밥심식당", "국물의민족사", "반반식당"],
  snack: ["와작칩", "고소미역칩", "단짠스틱", "새우대첩", "뻥이요뻥"],
  video: ["몰아보기", "정주행TV", "시네방", "누워서극장", "한편더"],
  shoes: ["달려라", "구름밑창", "뒤꿈치", "오래걸어", "바람신발"],
  sunscreen: ["해가림", "그늘한통", "백탁제로", "바르고끝", "양산대신"],
  earphone: ["쏙", "귓속말", "소리콩", "한쪽만", "버디팟"],
  laptop: ["가벼운북", "팬소리", "무릎컴", "알루미", "열일북"],
  shopping: ["담아담아", "새벽문앞", "장바구니", "싸다시장", "택배왔숑"],
  bank: ["차곡은행", "돼지뱅크", "이자조금", "월급은행", "모아뱅크"],
  delivery: ["문앞에", "배달가자", "곧도착", "식기전에", "한그릇"],
  pizza: ["쭉늘어나", "화덕아재", "반반피자", "치즈폭포", "도우명가"],
  beer: ["첫모금", "거품가득", "캬", "퇴근라거", "골목맥주"],
  music: ["흥얼", "귀호강", "한곡반복", "플리장인", "볼륨업"],
};

function random(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

export function sampleDataset(): Dataset {
  const topics = TOPIC_SPECS.slice(0, TOPIC_COUNT).map((spec, t) => {
    const rand = random(t * 131 + 29);
    for (let i = 0; i < 5; i++) rand();
    // AI마다 가장 좋아하는 브랜드가 하나씩 있고, 앞쪽 브랜드일수록 겹치기 쉽습니다.
    const favorite = SURFACES.map(() => Math.min(4, Math.floor(rand() ** 1.6 * 5)));
    const rows = BRANDS[spec.id].map((name, i) => ({
      id: `sample-${spec.id}-${i}`,
      name,
      cells: SURFACES.map((s, m) => ({
        model_id: s.model_id,
        trials: TRIALS,
        mentions: favorite[m] === i ? 19 + Math.round(rand() * 28) : Math.round(rand() * 18),
      })),
    }));
    const total = (r: (typeof rows)[number]) => r.cells.reduce((s, c) => s + c.mentions, 0);
    const matrix: Matrix = {
      category: { key: `sample-${spec.id}`, name_ko: spec.label },
      window: { from_week: "2026-11-22", to_week: "2026-12-13" },
      surfaces: SURFACES,
      rows: rows.sort((a, b) => total(b) - total(a)).map((r, i) => ({ ...r, rank: i + 1 })),
    };
    return { id: spec.id, label: spec.label, question: spec.question, categoryKey: `sample-${spec.id}`, categoryName: spec.label, matrix };
  });
  return { topics, fromWeek: "2026-11-22", toWeek: "2026-12-13", sample: true };
}

export function sampleCitations(): Citations[] {
  const rand = random(5);
  const types = ["community", "media", "portal", "shopping", "directory", "social"];
  return [
    {
      week_start: "2026-12-13",
      answers: SURFACES.map((s) => ({ model_id: s.model_id, asked: 100, answers: 100, cited_answers: 90 })),
      types: types.map((type) => ({
        type,
        by_model: SURFACES.map((s) => ({ model_id: s.model_id, responses: Math.round(10 + rand() * 60), answers: 100 })),
      })),
    },
  ];
}
