/** GenRank 응답을 기다리는 동안. 오래 걸리면 두 번째 줄이 늦게 나타납니다. */
export default function Loading() {
  return (
    <div className="page">
      <main className="prose loading" role="status" aria-live="polite">
        <h1>AI들이 출근하는 중입니다</h1>
        <p>GenRank에서 이번 주 답변을 받아 오고 있습니다.</p>
        <p className="slow">응답이 평소보다 늦습니다. 15초가 지나도 안 열리면 오류 안내가 나오고, 다시 불러올 수 있습니다.</p>
      </main>
    </div>
  );
}
