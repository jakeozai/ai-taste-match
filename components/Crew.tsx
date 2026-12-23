import type { ReactElement } from "react";

/** 음식 모양 수습사원 여섯 명. 공유 이미지에서도 쓰려고 색을 CSS가 아니라 속성으로 넣습니다. */
export type Mood = "calm" | "happy" | "sweat" | "sad";
const INK = "#1d2b28";
const line = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** 몸통 그림과 얼굴 중심 */
const BODIES: { art: ReactElement; x: number; y: number }[] = [
  {
    x: 60, y: 56, // 김밥
    art: (
      <g key="b">
        <path d="M49 17q11-13 22 0l37 68q8 21-14 21H26q-22 0-14-21z" fill="#fff" {...line} />
        <path d="M39 80h42v26H39z" fill="#2c3b37" {...line} />
      </g>
    ),
  },
  {
    x: 60, y: 60, // 식빵
    art: (
      <g key="b">
        <path d="M24 54C4 46 10 14 36 14h48c26 0 32 32 12 40v44q0 9-9 9H33q-9 0-9-9z" fill="#c9833c" {...line} />
        <path d="M33 47C20 42 24 23 39 23h42c15 0 19 19 6 24v45q0 6-6 6H39q-6 0-6-6z" fill="#ffe3b0" />
      </g>
    ),
  },
  {
    x: 60, y: 66, // 귤
    art: (
      <g key="b">
        <ellipse cx="60" cy="66" rx="50" ry="42" fill="#ff9b30" {...line} />
        <path d="M60 25q3-18 26-16-3 18-26 16z" fill="#4fae5b" {...line} />
        <path d="M60 26v-9" fill="none" {...line} />
      </g>
    ),
  },
  {
    x: 60, y: 62, // 계란
    art: (
      <g key="b">
        <path d="M57 12c20-6 27 9 38 17s20 21 12 36-6 32-24 36-26 11-41 4-30-8-33-27S5 47 17 36 39 17 57 12z" fill="#fff" {...line} />
        <circle cx="60" cy="61" r="31" fill="#ffc927" />
      </g>
    ),
  },
  {
    x: 60, y: 68, // 가지
    art: (
      <g key="b">
        <path d="M37 32C24 48 17 62 17 77c0 21 18 32 43 32s43-11 43-32c0-15-7-29-20-45z" fill="#9a77d6" {...line} />
        <path d="M31 37q3-20 24-22l3-8h8l1 8q20 3 22 22-9 6-15-2-7 9-15 0-7 9-14 0-6 8-14 2z" fill="#4fae5b" {...line} />
      </g>
    ),
  },
  {
    x: 60, y: 60, // 딸기
    art: (
      <g key="b">
        <path d="M60 110C36 104 13 74 15 48c1-16 18-24 45-24s44 8 45 24c2 26-21 56-45 62z" fill="#ff7f9f" {...line} />
        <path d="M32 27q12-11 24-7l4-11 5 11q13-4 24 7-10 11-19 4-10 10-19 0-9 7-19-4z" fill="#4fae5b" {...line} />
        <path d="M30 78l2 4M88 78l-2 4M46 94l2 4M74 94l-2 4M27 56l1 4M93 56l-1 4" fill="none" {...line} strokeWidth={3} stroke="#fff" />
      </g>
    ),
  },
];

function face(x: number, y: number, mood: Mood): ReactElement[] {
  const l = x - 15;
  const r = x + 15;
  const stroke = { ...line, fill: "none" };
  switch (mood) {
    case "happy":
      return [
        <path key="e" d={`M${l - 6} ${y - 2}q6-9 12 0M${r - 6} ${y - 2}q6-9 12 0`} {...stroke} />,
        <path key="m" d={`M${x - 10} ${y + 8}h20q-1 13-10 13t-10-13z`} fill="#e0322b" {...line} strokeWidth={3} />,
      ];
    case "sweat":
      return [
        <circle key="l" cx={l} cy={y - 3} r={4.5} fill={INK} />,
        <circle key="r" cx={r} cy={y - 3} r={4.5} fill={INK} />,
        <path key="m" d={`M${x - 9} ${y + 13}q4.500-6 9 0t9 0`} {...stroke} strokeWidth={3.5} />,
        <path key="s" d={`M${r + 15} ${y - 22}q9 12 0 16-9-4 0-16z`} fill="#7ccbff" {...line} strokeWidth={3} />,
      ];
    case "sad":
      return [
        <path key="b" d={`M${l - 7} ${y - 9}l11-5M${r + 7} ${y - 9}l-11-5`} {...stroke} strokeWidth={3.500} />,
        <circle key="l" cx={l} cy={y - 1} r={4.5} fill={INK} />,
        <circle key="r" cx={r} cy={y - 1} r={4.5} fill={INK} />,
        <path key="m" d={`M${x - 8} ${y + 16}q8-9 16 0`} {...stroke} />,
      ];
    default:
      return [
        <circle key="l" cx={l} cy={y - 3} r={4.5} fill={INK} />,
        <circle key="r" cx={r} cy={y - 3} r={4.5} fill={INK} />,
        <path key="m" d={`M${x - 7} ${y + 9}q7 7 14 0`} {...stroke} />,
      ];
  }
}

/** 해고되면 드는 짐 상자. 화분과 머그컵이 들어 있습니다. */
const BOX = (
  <g key="box">
    <path d="M36 88q-9-13-1-20 8 6 6 20M41 86q3-13 12-13 0 11-9 15" fill="#4fae5b" {...line} strokeWidth={3} />
    <path d="M70 76h16v14H70zM86 79q9 0 6 8h-6" fill="#fff" {...line} strokeWidth={3} />
    <path d="M19 86h82l-5 32H24z" fill="#d9a15f" {...line} />
    <path d="M50 97h20" fill="none" {...line} />
  </g>
);

export function Crew({ kind, mood = "calm", box = false, size, className }: { kind: number; mood?: Mood; box?: boolean; size?: number; className?: string }) {
  const body = BODIES[kind % BODIES.length];
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      {[body.art, ...face(body.x, body.y, mood), ...(box ? [BOX] : [])]}
    </svg>
  );
}
