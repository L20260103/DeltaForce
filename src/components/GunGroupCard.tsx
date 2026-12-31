"use client";

import Link from "next/link";
import { detailHref, priceRange } from "@/lib/guns";
import type { GunCode, SchemeKey } from "@/lib/types";
import { CodeChip, PriceTag, TierBadge, VariantTag } from "./CodeBits";
import { CopyButton } from "./CopyButton";
import { useToast } from "./ToastProvider";

export function GunGroupCard({
  gun,
  rows,
  index,
  scheme,
  showDetail = true,
}: {
  gun: string;
  rows: GunCode[];
  index: number;
  scheme: SchemeKey;
  showDetail?: boolean;
}) {
  const first = rows[0];
  const { copiedId } = useToast();
  const range = priceRange(rows);

  return (
    <div className="panel clip mb-5 corner" id={`gun-${gun}`}>
      <div className="gun-head">
        <span className="idx">{String(index).padStart(2, "0")}</span>
        <span className="gun-name">{gun}</span>
        <TierBadge code={first} />
        <span className="muted text-[13px]">
          {first.code_gun} · {first.weapon_type}
        </span>
        {first.category && first.category !== "全面战场" && first.category !== "黑潮爆破" ? (
          <span className="tag clip-sm">{first.category}</span>
        ) : null}
        <span className="ml-auto flex items-center gap-4 text-[13px] muted flex-wrap">
          <span>
            <b className="text-white mono">{rows.length}</b> 套方案
          </span>
          {range ? (
            <span>
              价格 <b className="mono" style={{ color: "var(--gold)" }}>{range}</b>
            </span>
          ) : null}
          {showDetail ? (
            <Link href={detailHref(scheme, gun)} className="green">
              查看详情 ›
            </Link>
          ) : null}
        </span>
      </div>

      <div className="desktop-only">
        <div className="row text-[12px] muted tracking-[.12em] ops-grid" style={{ borderTop: 0, paddingTop: 8, paddingBottom: 6 }}>
          <div>排行</div>
          <div>改装方案</div>
          <div>改装价格</div>
          <div>改枪码</div>
          <div />
        </div>
        {rows.map((row) => (
          <div key={row.id} className={`row ops-grid ${copiedId === row.id ? "copied" : ""}`} data-code={row.code}>
            <div>
              <TierBadge code={row} />
            </div>
            <div>
              <VariantTag text={row.variant} />
            </div>
            <div>
              <PriceTag price={row.price} />
            </div>
            <CodeChip code={row} />
            <div className="flex justify-end">
              <CopyButton code={row} />
            </div>
          </div>
        ))}
      </div>

      <div className="mobile-only p-3">
        {rows.map((row, i) => (
          <MobileCodeCard key={row.id} code={row} index={i + 1} scheme={scheme} />
        ))}
      </div>
    </div>
  );
}

export function MobileCodeCard({
  code,
  index,
  scheme,
}: {
  code: GunCode;
  index: number;
  scheme: SchemeKey;
}) {
  const { copiedId } = useToast();
  return (
    <div className={`panel clip-sm p-4 mb-3 relative ${copiedId === code.id ? "panel-glow" : ""}`} data-code={code.code}>
      <div className="flex items-start gap-3">
        <span className="idx mt-1">{String(index).padStart(2, "0")}</span>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="text-[18px] font-black leading-tight">{code.label || code.variant || code.gun}</div>
            <TierBadge code={code} />
          </div>
          <div className="muted text-[12px] mt-1">
            {code.gun} · {code.weapon_type}
          </div>
        </div>
        <PriceTag price={code.price} />
      </div>
      <div className="mt-3">
        <CodeChip code={code} compact />
      </div>
      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
        <CopyButton code={code} height={42} full />
        <Link href={detailHref(scheme, code.gun)} className="btn-ghost clip-btn" style={{ height: 42, padding: "0 14px" }}>
          详情
        </Link>
      </div>
    </div>
  );
}
