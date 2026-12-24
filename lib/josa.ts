/** 받침에 따라 조사를 붙입니다. 영문 서비스 이름은 한국어로 읽는 소리를 기준으로 합니다. */
const ENGLISH_FINAL: Record<string, boolean> = { chatgpt: false, claude: false, gemini: false, copilot: true, perplexity: false, grok: true };

export function hasFinal(word: string): boolean {
  const key = word.trim().toLowerCase();
  if (key in ENGLISH_FINAL) return ENGLISH_FINAL[key];
  const last = word.trim().at(-1) ?? "";
  const code = last.charCodeAt(0) - 0xac00;
  return code >= 0 && code <= 11171 ? code % 28 !== 0 : false;
}

export const neun = (w: string) => `${w}${hasFinal(w) ? "은" : "는"}`;
export const eul = (w: string) => `${w}${hasFinal(w) ? "을" : "를"}`;
/** 단어 뒤에 붙일 조사만 돌려줍니다. 링크 같은 요소 뒤에 조사를 따로 붙일 때 씁니다. */
export const neunOf = (w: string) => (hasFinal(w) ? "은" : "는");
export const ragoOf = (w: string) => (hasFinal(w) ? "이라고" : "라고");
