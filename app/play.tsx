"use client";

import { useRouter } from "next/navigation";
import { GameScreen } from "@/components/GameScreen";
import type { Game } from "@/lib/engine";
import { encodeSave } from "@/lib/game";

export function Play({ game, week, live, period }: { game: Game; week: string; live: boolean; period: string }) {
  const router = useRouter();
  return (
    <GameScreen
      game={game}
      live={live}
      period={period}
      onFinish={(moves, faces) => {
        const code = encodeSave({ week, faces, moves });
        try {
          sessionStorage.setItem("mine", code);
        } catch {
          // 저장이 막힌 브라우저에서는 결과 화면의 단추 문구만 달라집니다.
        }
        router.push(`/r/${code}`);
      }}
    />
  );
}
