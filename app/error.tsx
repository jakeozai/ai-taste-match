"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="page">
      <main className="prose">
        <h1>순위 데이터를 불러오지 못했습니다</h1>
        <p>GenRank가 응답하지 않거나 호출 한도에 걸렸습니다. 1분 뒤에 다시 불러와 주세요.</p>
        <button type="button" className="primary" onClick={reset}>
          다시 불러오기
        </button>
      </main>
    </div>
  );
}
