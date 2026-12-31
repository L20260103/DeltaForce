"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { codesForScheme, HOT_GUNS, T0_PICKS } from "@/lib/schemes";
import { detailHref, gunIdentity, normalizeGunName, uniqueGuns } from "@/lib/guns";
import { useCatalog } from "./CatalogProvider";
import { CatalogGate, ModeTabs } from "./StatusViews";
import { FavoritesSection } from "./FavoritesSection";
import { CodeChip, PriceTag, TierBadge, VariantTag } from "./CodeBits";
import { CopyButton } from "./CopyButton";
import { SearchIcon } from "./icons";

export function HomePage() {
  return (
    <CatalogGate>
      <HomeContent />
    </CatalogGate>
  );
}

function HomeContent() {
  const { codes } = useCatalog();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const all = codesForScheme(codes, "all");
  const meng = codesForScheme(codes, "meng");
  const hei = codesForScheme(codes, "hei");
  const quan = codesForScheme(codes, "quan");
  const featured = all.find((c) => c.gun === "MK47") ?? all[0];
  const t0 = all.filter((c) => c.tier === "T0");
  const picks = T0_PICKS.map((gun) => all.find((c) => c.gun === gun)).filter(Boolean);

  const cats = useMemo(
    () => [
      ["全部", all.length],
      ["步枪（按枪种）", all.filter((c) => !c.category && c.source_block === "left").length],
      ["冲锋枪（按枪种）", all.filter((c) => !c.category && c.source_block === "right").length],
      ["轻机枪版本", all.filter((c) => c.category === "轻机枪版本").length],
      ["连狙栓狙版本", all.filter((c) => c.category === "连狙栓狙版本").length],
      ["喷子手枪版本", all.filter((c) => c.category === "喷子手枪版本").length],
    ],
    [all],
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    router.push(query.trim() ? `/search/?q=${encodeURIComponent(query.trim())}` : "/operations/");
  }

  return (
    <motion.main initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <FavoritesSection />
      <section className="wrap pt-10 lg:pt-14 pb-10 grid gap-10 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <div className="tag clip-sm mono">◆ DELTA FORCE · 三角洲行动</div>
          <h1 className="font-black leading-[1.05] mt-6 text-[44px] lg:text-[76px]">
            三角洲
            <br />
            <span className="green glow-text">改枪码</span>数据库
          </h1>
          <p className="muted text-[16px] lg:text-[19px] mt-5 leading-relaxed max-w-[640px]">
            烽火地带模式（全枪械方案、猛攻高手高操控方案）、全面战场模式、黑潮爆破模式 —— 4
            套方案表集中展示，按枪械分组，按排行、价格、改装方案筛选，一键复制改枪码。
          </p>
          <form
            onSubmit={submit}
            className="mt-8 flex items-center clip panel-glow"
            style={{ background: "#0A0F0D", border: "1px solid rgba(15,247,150,.45)", height: 64, maxWidth: 680 }}
          >
            <div className="pl-5 pr-3 green">
              <SearchIcon />
            </div>
            <input
              className="bg-transparent border-0 outline-none text-[17px] flex-1 text-[#E8F1EC]"
              placeholder="输入枪械名，如 MK47、M7、KC17…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="btn-copy" style={{ height: 64, padding: "0 28px", fontSize: 17, clipPath: "polygon(14px 0,100% 0,100% 100%,0 100%)" }}>
              搜索改枪码
            </button>
          </form>
          <div className="hot-row">
            <span className="hot-label">热门：</span>
            <div className="hot-chips">
              {HOT_GUNS.map((gun) => {
                const key = normalizeGunName(gun);
                const row = all.find((c) => normalizeGunName(c.gun) === key || gunIdentity(c) === key);
                return (
                  <Link key={gun} href={detailHref("all", row?.gun || gun)} className="chip clip-sm">
                    {gun}
                    {row ? <TierBadge code={row} /> : null}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {featured ? (
          <div className="panel clip corner panel-glow p-6 relative overflow-hidden">
            <div className="reticle" style={{ width: 260, height: 260, right: -80, top: -80 }} />
            <div className="reticle" style={{ width: 180, height: 180, right: -40, top: -40 }} />
            <div className="flex justify-between items-center">
              <div className="mono text-[11px] tracking-[.25em] green">{"// FEATURED · 烽火地带模式 · T0"}</div>
              <TierBadge code={featured} />
            </div>
            <div className="flex items-end gap-3 mt-4">
              <span className="font-black text-[40px]">{featured.gun}</span>
              <span className="muted mb-2">{featured.code_gun}</span>
            </div>
            <div className="mt-2 flex gap-2">
              <VariantTag text={featured.variant} />
              <PriceTag price={featured.price} />
            </div>
            <div className="mt-5">
              <CodeChip code={featured} />
            </div>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
              <CopyButton code={featured} label="一键复制改枪码" height={52} full />
              <Link href={`/detail/?scheme=all&gun=${encodeURIComponent(featured.gun)}`} className="btn-ghost clip-btn">
                全部 {all.filter((c) => c.gun === featured.gun).length} 套 ›
              </Link>
            </div>
            <div className="hazard mt-6" />
            <div className="grid grid-cols-3 gap-3 mt-5 text-center">
              {(["T0", "T1", "T2", "T3"] as const)
                .filter((tier) => all.some((row) => row.tier === tier))
                .map((tier) => (
                  <Link key={tier} href={`/operations/?tier=${tier}`} className="py-3 clip-sm tier-home-link" style={{ background: "#0A0F0D", border: "1px solid #223129" }}>
                    <div className={`tier tier-${tier}`}>{tier}</div>
                    <div className="mono font-bold mt-2">{all.filter((c) => c.tier === tier).length} 条</div>
                  </Link>
                ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="wrap">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <Stat n={codes.length} label="改枪码总数" sub="4 个方案表合计" />
          <Stat n={all.length} label="烽火地带 · 全枪械方案" sub={`${uniqueGuns(all).length} 把枪械`} />
          <Stat n={meng.length} label="烽火地带 · 猛攻高操控" sub={`${uniqueGuns(meng).length} 把枪械`} />
          <Stat n={quan.length} label="全面战场模式" sub={`${uniqueGuns(quan).length} 把枪械`} />
          <Stat n={hei.length} label="黑潮爆破模式" sub={`${uniqueGuns(hei).length} 把枪械`} />
        </div>
      </section>

      <section className="wrap mt-10">
        <div className="flex items-end justify-between mb-4 gap-4 flex-wrap">
          <div>
            <div className="mono text-[11px] tracking-[.25em] green">{"// RANKS"}</div>
            <h2 className="text-[28px] font-black mt-1">按排行查看全枪械方案</h2>
          </div>
          <div className="muted text-[13px]">只统计烽火地带全枪械方案</div>
        </div>
        <div className="tier-home-chips">
          {["T0", "T1", "T2", "T3"]
            .filter((tier) => all.some((row) => row.tier === tier))
            .map((tier) => (
              <Link key={tier} href={`/operations/?tier=${tier}`} className={`tier-home-chip tier-home-${tier}`}>
                <span className={`tier tier-${tier}`}>{tier}</span>
                <span>
                  <b>{tier} 方案</b>
                  <small className="mono">{all.filter((row) => row.tier === tier).length} 条 · {new Set(all.filter((row) => row.tier === tier).map((row) => row.gun)).size} 把枪</small>
                </span>
              </Link>
            ))}
        </div>
      </section>

      <section className="wrap mt-10">
        <div className="flex items-end justify-between mb-4 gap-4 flex-wrap">
          <div>
            <div className="mono text-[11px] tracking-[.25em] green">{"// MODES"}</div>
            <h2 className="text-[28px] font-black mt-1">选择模式</h2>
          </div>
          <div className="muted text-[13px]">烽火地带模式包含「全枪械方案」与「猛攻高手高操控方案」</div>
        </div>
        <ModeTabs active="all" />
      </section>

      <section className="wrap mt-10 grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="panel clip p-5 corner">
          <div className="side-h">全枪械方案 · 分类</div>
          {cats.map(([name, count], i) => (
            <Link key={String(name)} href="/operations/" className={`side-item ${i === 0 ? "on" : ""}`}>
              <span>{name}</span>
              <span className="n">{count}</span>
            </Link>
          ))}
          <div className="side-h mt-6">版本排行</div>
          <div className="flex flex-wrap gap-2">
            {["T0", "T1", "T2", "T3"]
              .filter((tier) => all.some((row) => row.tier === tier))
              .map((tier) => (
                <Link key={tier} href={`/operations/?tier=${tier}`} className={`tier tier-${tier}`}>
                  {tier}
                </Link>
              ))}
            {["连狙", "狙击", "手枪", "弓弩"].map((cls) => (
              <span key={cls} className="tier tier-cls">
                {cls}
              </span>
            ))}
          </div>
          <div className="side-h mt-6">改装方案</div>
          <div className="flex flex-wrap gap-2">
            {["满改", "半改", "丐版", "性价比", "腰射"].map((item) => (
              <span key={item} className="chip clip-sm">
                {item}
              </span>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-end justify-between mb-4">
            <div>
              <div className="mono text-[11px] tracking-[.25em] green">{"// T0 PICKS"}</div>
              <h2 className="text-[28px] font-black mt-1">T0 热门方案</h2>
            </div>
            <Link href="/operations/" className="green text-[14px]">
              查看全枪械方案 ›
            </Link>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {picks.map((row) =>
              row ? (
                <div key={row.id} className="panel clip p-5 corner">
                  <div className="flex items-center gap-3">
                    <span className="gun-name text-[22px]">{row.gun}</span>
                    <TierBadge code={row} />
                    <span className="ml-auto">
                      <PriceTag price={row.price} />
                    </span>
                  </div>
                  <div className="mt-2">
                    <VariantTag text={row.variant} /> <span className="muted text-[12px] ml-2">{row.code_gun}</span>
                  </div>
                  <div className="mt-4">
                    <CodeChip code={row} compact />
                  </div>
                  <div className="mt-3 flex justify-end">
                    <CopyButton code={row} />
                  </div>
                </div>
              ) : null,
            )}
          </div>
          <div className="muted text-[13px] mt-4">T0 方案共 {t0.length} 条，完整列表见全枪械方案。</div>
        </div>
      </section>
    </motion.main>
  );
}

function Stat({ n, label, sub }: { n: number; label: string; sub: string }) {
  return (
    <div className="panel clip-sm corner px-5 py-4">
      <div className="big-num text-[36px] green glow-text leading-none">{n}</div>
      <div className="font-bold mt-2">{label}</div>
      <div className="muted text-[12px] mt-1">{sub}</div>
    </div>
  );
}
