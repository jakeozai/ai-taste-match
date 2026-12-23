import Link from "next/link";
import { shortWeek } from "@/lib/site";
import type { Dataset } from "@/lib/types";

export function Footer({ data }: { data: Pick<Dataset, "fromWeek" | "toWeek" | "sample"> }) {
  return (
    <footer className="footer">
      <p>
        {data.sample ? (
          "지금은 화면 확인용 가상 데이터입니다. 브랜드와 숫자는 모두 지어낸 것입니다."
        ) : (
          <>
            출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a>, {shortWeek(data.fromWeek, data.toWeek)} 측정
          </>
        )}
      </p>
      <p>
        <Link href="/how">규칙과 데이터</Link>
      </p>
    </footer>
  );
}
