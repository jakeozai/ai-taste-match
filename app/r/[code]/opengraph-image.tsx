import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Crew } from "@/components/Crew";
import { lastMistake } from "@/lib/engine";
import { TITLE } from "@/lib/site";
import { loadResult } from "./load";

export const alt = "정규직으로 전환된 AI와 해고된 AI를 적은 인사 발령 카드";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 21600;

const font = (file: string) => readFile(join(process.cwd(), "assets", file));

export default async function Card({ params }: { params: Promise<{ code: string }> }) {
  const r = await loadResult((await params).code);
  const [bagel, pretendard] = await Promise.all([font("BagelFatOne-ko.ttf"), font("Pretendard-SemiBold.otf")]);
  const first = r?.state.fired[0];
  const why = r && first ? lastMistake(r.state, first.ai) : null;

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#0f6b5b", padding: 36, fontFamily: "Pretendard", color: "#1d2b28" }}>
      <div style={{ position: "relative", display: "flex", flex: 1, alignItems: "center", background: "#fff", padding: "0 60px" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 640 }}>
          <div style={{ fontSize: 32 }}>{TITLE}</div>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Bagel", fontSize: 76, lineHeight: 1.15, marginTop: 20 }}>
            <span>{r ? r.hero.name : "발령을"}</span>
            <span>{r ? "정규직 전환" : "찾을 수 없음"}</span>
          </div>
          {r && first && (
            <div style={{ display: "flex", flexDirection: "column", fontSize: 30, lineHeight: 1.5, marginTop: 28 }}>
              <span>{`해고 1호 ${r.game.ais[first.ai].name}`}</span>
              {why?.brand && <span>{`사유: ${why.label} 물었더니 “${why.brand}”`}</span>}
            </div>
          )}
        </div>
        {Crew({ kind: r ? r.faces[r.state.winner!] : 0, mood: "happy", size: 340 })}
        <div
          style={{
            position: "absolute", right: 44, bottom: 40, width: 150, height: 150, display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", border: "9px solid #e0322b", borderRadius: 24, color: "#e0322b", background: "#fff",
            fontFamily: "Bagel", fontSize: 50, lineHeight: 1.05, transform: "rotate(-9deg)",
          }}
        >
          <span>입맛</span>
          <span>대로</span>
        </div>
      </div>
    </div>,
    { ...size, fonts: [{ name: "Bagel", data: bagel, weight: 400 }, { name: "Pretendard", data: pretendard, weight: 600 }] },
  );
}
