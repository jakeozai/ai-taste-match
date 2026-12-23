import type { GameBrand } from "@/lib/engine";
import { brandUrl, categoryUrl, GENRANK_HOME } from "@/lib/links";

/**
 * 데이터 바로 옆에 붙이는 출처 한 줄: 출처, 측정 기간, GenRank 원본 카테고리 링크.
 * 가상 데이터일 때는 원본이 없으므로 링크 대신 그 사실을 적습니다.
 */
export function SourceLine({
  live,
  week,
  categoryKey,
  categoryName,
}: {
  live: boolean;
  week: string;
  categoryKey?: string;
  categoryName?: string;
}) {
  if (!live) return <p className="source">가상 데이터 · 브랜드와 숫자는 지어낸 것입니다</p>;
  return (
    <p className="source">
      출처: <a href={GENRANK_HOME}>GenRank.com</a>
      {week && <> · {week} 측정</>}
      {categoryKey && (
        <>
          {" "}
          · <a href={categoryUrl(categoryKey)}>{categoryName ?? "카테고리"} 원본 보기</a>
        </>
      )}
    </p>
  );
}

/** 브랜드 이름. 실제 데이터이고 GenRank 브랜드 주소가 있으면 원본으로 연결합니다. */
export function BrandName({ brand, live }: { brand: GameBrand; live: boolean }) {
  if (!live || !brand.slug) return <>{brand.name}</>;
  return <a href={brandUrl(brand.slug)}>{brand.name}</a>;
}
