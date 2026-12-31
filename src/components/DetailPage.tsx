"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { codesForScheme, schemeByKey, schemeOf } from "@/lib/schemes";
import { matchesGunQuery, priceRange, sameGun } from "@/lib/guns";
import type { SchemeKey } from "@/lib/types";
import { useCatalog } from "./CatalogProvider";
import { CatalogGate } from "./StatusViews";
import { GunGroupCard } from "./GunGroupCard";
import { CodeChip, PriceTag, TierBadge, VariantTag } from "./CodeBits";
import { CopyButton } from "./CopyButton";

export function DetailPage() {
  return (
    <CatalogGate>
      <DetailContent />
    </CatalogGate>
  );
}

function DetailContent() {
  const params = useSearchParams();
  const scheme = (params.get("scheme") || "all") as SchemeKey;
  const gun = params.get("gun") || "";
  const { codes } = useCatalog();
  const meta = schemeByKey(scheme);
  const pool = codesForScheme(codes, scheme);
  const rows = pool.filter((c) => matchesGunQuery(c, gun) || c.gun === gun);
  const first = rows[0];

  if (!first) {
    return (
      <div className="wrap py-16">
        <div className="panel clip corner p-8">
          <h1 className="text-[28px] font-black">未找到该枪械</h1>
          <p className="muted mt-3">请从模式列表重新选择枪械。</p>
          <Link href={meta.href} className="btn-ghost clip-btn mt-5 inline-flex">
            返回列表
          </Link>
        </div>
      </div>
    );
  }

  const related = codes.filter((c) => schemeOf(c) !== scheme && sameGun(c, first));
  const relatedGroups = [
    { key: "all" as const, title: "全枪械方案" },
    { key: "meng" as const, title: "猛攻高手高操控方案" },
    { key: "quan" as const, title: "全面战场模式" },
    { key: "hei" as const, title: "黑潮爆破模式" },
  ]
    .filter((g) => g.key !== scheme)
    .map((g) => ({ ...g, rows: related.filter((c) => schemeOf(c) === g.key) }))
    .filter((g) => g.rows.length);

  const t0Guns = [...new Set(codesForScheme(codes, "all").filter((c) => c.tier === "T0").map((c) => c.gun))];
  const index = [...new Set(pool.map((c) => c.gun))].indexOf(first.gun) + 1;

  return (
    <motion.main className="wrap pt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mono text-[12px] muted">
        <Link href="/">首页</Link> <span className="mx-2">/</span> {meta.root} <span className="mx-2">/</span>{" "}
        {meta.sub ? (
          <>
            {meta.sub} <span className="mx-2">/</span>
          </>
        ) : null}
        <span className="green">{first.gun}</span>
      </div>

      <div className="panel clip corner panel-glow mt-4 p-7 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-[520px] pointer-events-none" style={{ background: "radial-gradient(closest-side, rgba(15,247,150,.14), transparent)" }} />
        <div className="reticle" style={{ width: 340, height: 340, right: -90, top: -120 }} />
        <div className="reticle" style={{ width: 220, height: 220, right: -30, top: -60 }} />
        <div className="flex items-center gap-5 relative flex-wrap">
          <span className="idx text-[14px]">GUN // {String(index).padStart(2, "0")}</span>
          <h1 className="font-black leading-none text-[40px] lg:text-[64px]">{first.gun}</h1>
          <TierBadge code={first} large />
          <div className="ml-2">
            <div className="text-[20px] font-bold">{first.code_gun}</div>
            <div className="muted text-[13px] mono tracking-[.15em]">
              {first.weapon_type} · {meta.root}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-7 relative max-w-[900px]">
          <Stat label="方案数量" value={`${rows.length} 套`} />
          <Stat label="价格区间" value={priceRange(rows) || "—"} />
          <Stat label="版本排行" value={scheme === "all" ? first.tier || first.weapon_class || "—" : "—"} />
          <Stat label="其他方案表" value={`${related.length} 条`} />
        </div>
      </div>

      <div className="grid gap-6 mt-6 lg:grid-cols-[1fr_360px]">
        <div>
          <GunGroupCard gun={first.gun} rows={rows} index={index} scheme={scheme} showDetail={false} />
          {relatedGroups.length ? (
            <div className="panel clip p-5 corner">
              <div className="side-h">{first.gun} 在其他方案表中的改枪码</div>
              {relatedGroups.map((group) => (
                <div key={group.key} className="mt-3">
                  <div className="text-[14px] font-bold mb-2">
                    {group.title} <span className="muted mono text-[12px]">{group.rows.length} 条</span>
                  </div>
                  {group.rows.map((row) => (
                    <div key={row.id} className="row related-grid" style={{ paddingLeft: 0, paddingRight: 0 }} data-code={row.code}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <TierBadge code={row} />
                        <VariantTag text={row.variant || row.label} />
                      </div>
                      <CodeChip code={row} />
                      <div>
                        <PriceTag price={row.price} />
                      </div>
                      <div className="flex justify-end">
                        <CopyButton code={row} />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <div>
          <div className="panel clip corner p-5">
            <div className="side-h">使用方法</div>
            <ol className="space-y-3 text-[14.5px] leading-relaxed">
              <li>
                <b className="green mono">01</b>　选择合适的改装方案
              </li>
              <li>
                <b className="green mono">02</b>　点击「一键复制」复制改枪码
              </li>
              <li>
                <b className="green mono">03</b>　在游戏内改枪界面导入改枪码
              </li>
            </ol>
          </div>
          {scheme === "all" ? (
            <div className="panel clip corner p-5 mt-5">
              <div className="side-h">同为 T0 的枪械</div>
              <div className="flex flex-wrap gap-2">
                {t0Guns.map((name) => {
                  const row = codesForScheme(codes, "all").find((c) => c.gun === name);
                  return (
                    <Link
                      key={name}
                      href={`/detail/?scheme=all&gun=${encodeURIComponent(name)}`}
                      className={`chip clip-sm ${name === first.gun ? "on" : ""}`}
                    >
                      {name}
                      {row ? <TierBadge code={row} /> : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </motion.main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="clip-sm px-4 py-3" style={{ background: "#0A0F0D", border: "1px solid #223129" }}>
      <div className="muted text-[12px] tracking-[.12em]">{label}</div>
      <div className="big-num text-[24px] mt-1">{value}</div>
    </div>
  );
}
