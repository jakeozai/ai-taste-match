import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <main className="prose">
        <h1>발령을 찾을 수 없습니다</h1>
        <p>주소가 잘렸거나, 채택한 브랜드가 이번 주 답변에서 빠졌습니다. 한 판 더 하면 새 발령이 나옵니다.</p>
        <Link className="primary" href="/">
          AI 출근시키기
        </Link>
      </main>
    </div>
  );
}
