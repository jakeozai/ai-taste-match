"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Actions, useShare } from "@/components/ShareBar";

/** 내가 방금 한 판이면 공유가, 친구에게 받은 주소면 게임 시작이 먼저 나옵니다. */
export function ShareResult({ text, code }: { text: string; code: string }) {
  const { share, message } = useShare(text);
  const [mine, setMine] = useState(false);

  useEffect(() => {
    try {
      setMine(sessionStorage.getItem("mine") === code);
    } catch {
      setMine(false);
    }
  }, [code]);

  return (
    <Actions message={message}>
      {mine ? (
        <>
          <button type="button" className="primary" onClick={share}>
            친구에게 발령 알리기
          </button>
          <Link className="quiet" href="/">
            새 수습사원 받기
          </Link>
        </>
      ) : (
        <>
          <Link className="primary" href="/">
            나도 해고하러 가기
          </Link>
          <button type="button" className="quiet" onClick={share}>
            이 발령 공유하기
          </button>
        </>
      )}
    </Actions>
  );
}
