"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { searchCodes } from "@/lib/guns";
import { schemeByKey, schemeOf } from "@/lib/schemes";
import { useCatalog } from "./CatalogProvider";
import { CatalogGate } from "./StatusViews";
import { CodeChip, PriceTag, TierBadge, VariantTag } from "./CodeBits";
import { CopyButton } from "./CopyButton";
import { detailHref } from "@/lib/guns";

export function SearchPage() {
  return (
    <CatalogGate>
      <SearchContent />
    </CatalogGate>
  );
}

function SearchContent() {
  const params = useSearchParams();
  const q = params.get("q") || "";
  const { codes } = useCatalog();
  const results = searchCodes(codes, q);

  return (
    <main className="wrap pt-8">
      <div className="mono text-[12px] muted">
        <Link href="/">首页</Link> <span className="mx-2">/</span> <span className="green">搜索</span>
      </div>
      <h1 className="text-[32px] lg:text-[40px] font-black mt-3">
        搜索<span className="green glow-text">改枪码</span>
      </h1>
      <p className="muted mt-3">
        {q ? `关键词「${q}」` : "输入枪械名、改装方案或改枪码"} · 找到 {results.length} 条
      </p>
      <div className="panel clip corner mt-6">
        {results.map((row, i) => {
          const scheme = schemeOf(row);
          const meta = schemeByKey(scheme);
          return (
            <div key={row.id} className="row quan-grid" data-code={row.code}>
              <div className="idx">{String(i + 1).padStart(2, "0")}</div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Link href={detailHref(scheme, row.gun)} className="font-black">
                    {row.gun}
                  </Link>
                  <TierBadge code={row} />
                </div>
                <div className="muted text-[12px] mt-1">{meta.name}</div>
                <div className="mt-2">
                  <VariantTag text={row.variant || row.label} />
                </div>
              </div>
              <div>
                <CodeChip code={row} />
                <div className="mt-2">
                  <PriceTag price={row.price} />
                </div>
              </div>
              <div className="flex justify-end">
                <CopyButton code={row} />
              </div>
            </div>
          );
        })}
        {!results.length ? <div className="p-8 muted">没有匹配的改枪码。试试 MK47、满改 或一段改枪码。</div> : null}
      </div>
    </main>
  );
}
