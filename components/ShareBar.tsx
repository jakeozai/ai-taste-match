"use client";

import { useState, type ReactNode } from "react";

/** 공유 창이 없는 브라우저에서는 문구와 주소를 복사합니다. */
export function useShare(text: string) {
  const [message, setMessage] = useState("");

  async function share() {
    const url = location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: text, text, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setMessage("발령 내용을 복사했습니다");
    } catch {
      setMessage("복사하지 못했습니다. 주소창의 주소를 복사해 주세요");
    }
  }
  return { share, message };
}

export function Actions({ children, message = "" }: { children: ReactNode; message?: string }) {
  return (
    <div className="actions">
      {children}
      <p className="status" role="status">
        {message}
      </p>
    </div>
  );
}
