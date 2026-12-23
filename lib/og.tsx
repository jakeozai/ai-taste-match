import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { TITLE } from "./site";

/** 공유 이미지 공통 틀: 초록 매트 위 흰 종이, 위에 서비스 이름, 아래에 출처 */
export const OG_SIZE = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "assets", file));

export async function ogCard({ kicker, heading, lines, foot }: { kicker: string; heading: string; lines: string[]; foot: string }) {
  const [bagel, pretendard] = await Promise.all([font("BagelFatOne-ko.ttf"), font("Pretendard-SemiBold.otf")]);
  const body: ReactElement = (
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#0f6b5b", padding: 36, fontFamily: "Pretendard", color: "#1d2b28" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "#fff", padding: "44px 60px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, borderBottom: "3px solid #1d2b28", paddingBottom: 12 }}>
          <span style={{ fontFamily: "Bagel" }}>{kicker}</span>
          <span>{TITLE}</span>
        </div>
        <div style={{ display: "flex", fontFamily: "Bagel", fontSize: heading.length > 16 ? 58 : 72, lineHeight: 1.2, marginTop: 28 }}>{heading}</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 32, lineHeight: 1.45, marginTop: 24 }}>
          {lines.slice(0, 4).map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
        <div style={{ display: "flex", marginTop: "auto", fontSize: 24, color: "#55645f" }}>{foot}</div>
      </div>
    </div>
  );
  return new ImageResponse(body, {
    ...OG_SIZE,
    fonts: [
      { name: "Bagel", data: bagel, weight: 400 },
      { name: "Pretendard", data: pretendard, weight: 600 },
    ],
  });
}

export const ogFoot = (live: boolean, period: string) =>
  live ? `출처: GenRank.com · ${period} 측정` : "가상 데이터 · 브랜드와 숫자는 지어낸 것입니다";
