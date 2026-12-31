"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { codesForScheme, PRICE_FILTERS, VARIANT_FILTERS } from "@/lib/schemes";
import { groupByGun, searchCodes, uniqueGuns } from "@/lib/guns";
import { useCatalog } from "./CatalogProvider";
import { CatalogGate } from "./StatusViews";
import { GunGroupCard } from "./GunGroupCard";
import { TierBadge } from "./CodeBits";
import { SearchIcon } from "./icons";
import { TierFilterBar } from "./TierFilterBar";
import { FavoriteChip } from "./FavoriteChip";
import { isFavoriteGun } from "@/lib/favorites";

type CatKey = "all" | "rifle" | "smg" | "轻机枪版本" | "连狙栓狙版本" | "喷子手枪版本";

const TIER_ORDER = ["T0", "T1", "T2", "T3"];

export function OperationsAllPage() {
  return (
    <CatalogGate>
      <OperationsAllContent />
    </CatalogGate>
  );
}

function OperationsAllContent() {
  const { codes } = useCatalog();
  const router = useRouter();
  const params = useSearchParams();
  const all = codesForScheme(codes, "all");
  const [cat, setCat] = useState<CatKey>("all");
  const [weaponClass, setWeaponClass] = useState<string | null>(null);
  const [variant, setVariant] = useState<string | null>(null);
  const [price, setPrice] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"sheet" | "price">("sheet");
  const [gunJump, setGunJump] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [favOnly, setFavOnly] = useState(false);

  const existingTiers = TIER_ORDER.filter((tier) => all.some((row) => row.tier === tier));
  const tierParam = params.get("tier");
  const rank = tierParam && existingTiers.includes(tierParam) ? tierParam : null;

  function setRank(next: string | null) {
    const search = new URLSearchParams(params.toString());
    if (next) search.set("tier", next);
    else search.delete("tier");
    const qs = search.toString();
    router.replace(qs ? `/operations/?${qs}` : "/operations/", { scroll: false });
    setGunJump(null);
  }

  const scoped = useMemo(() => {
    let rows = all;
    if (cat === "rifle") rows = rows.filter((c) => !c.category && c.source_block === "left");
    if (cat === "smg") rows = rows.filter((c) => !c.category && c.source_block === "right");
    if (cat === "轻机枪版本" || cat === "连狙栓狙版本" || cat === "喷子手枪版本") {
      rows = rows.filter((c) => c.category === cat);
    }
    if (weaponClass) rows = rows.filter((c) => c.weapon_class === weaponClass);
    if (variant) rows = rows.filter((c) => (c.variant || "").includes(variant));
    if (price) {
      const rule = PRICE_FILTERS.find((p) => p.key === price);
      if (rule) rows = rows.filter((c) => c.price_value != null && rule.test(c.price_value));
    }
    if (favOnly) rows = rows.filter(isFavoriteGun);
    return searchCodes(rows, query);
  }, [all, cat, weaponClass, variant, price, query, favOnly]);

  const filtered = useMemo(() => {
    let rows = rank ? scoped.filter((c) => c.tier === rank) : scoped;
    if (gunJump) rows = rows.filter((c) => c.gun === gunJump);
    const copy = [...rows];
    if (sort === "price") copy.sort((a, b) => (a.price_value ?? 0) - (b.price_value ?? 0));
    else copy.sort((a, b) => a.sort_order - b.sort_order);
    return copy;
  }, [scoped, rank, gunJump, sort]);

  const groups = groupByGun(filtered);
  const guns = uniqueGuns(all);
  const tierOptions = [
    { key: "all", label: "全部", count: scoped.length },
    ...existingTiers.map((tier) => ({
      key: tier,
      label: tier,
      count: scoped.filter((row) => row.tier === tier).length,
    })),
  ];

  const cats: Array<[CatKey, string, number]> = [
    ["all", "全部", all.length],
    ["rifle", "步枪（按枪种）", all.filter((c) => !c.category && c.source_block === "left").length],
    ["smg", "冲锋枪（按枪种）", all.filter((c) => !c.category && c.source_block === "right").length],
    ["轻机枪版本", "轻机枪版本", all.filter((c) => c.category === "轻机枪版本").length],
    ["连狙栓狙版本", "连狙栓狙版本", all.filter((c) => c.category === "连狙栓狙版本").length],
    ["喷子手枪版本", "喷子手枪版本", all.filter((c) => c.category === "喷子手枪版本").length],
  ];

  const indexSource = rank ? all.filter((c) => c.tier === rank) : all;
  const indexGroups = [
    ["步枪", indexSource.filter((c) => !c.category && c.source_block === "left")],
    ["冲锋枪", indexSource.filter((c) => !c.category && c.source_block === "right")],
    ["轻机枪版本", indexSource.filter((c) => c.category === "轻机枪版本")],
    ["连狙栓狙版本", indexSource.filter((c) => c.category === "连狙栓狙版本")],
    ["喷子手枪版本", indexSource.filter((c) => c.category === "喷子手枪版本")],
  ] as const;

  return (
    <motion.main className="wrap pt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mono text-[12px] muted">
        <Link href="/">首页</Link> <span className="mx-2">/</span> 烽火地带模式 <span className="mx-2">/</span>{" "}
        <span className="green">全枪械方案</span>
      </div>
      <div className="flex items-end justify-between mt-3 gap-4 flex-wrap">
        <div>
          <h1 className="text-[32px] lg:text-[40px] font-black leading-none">
            烽火地带模式 · <span className="green glow-text">全枪械方案</span>
          </h1>
          <div className="muted mt-3">
            {all.length} 条改枪码 · {guns.length} 把枪械 · 按枪械分组展示
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 mt-4 flex-wrap">
        <span className="mono text-[11px] tracking-[.2em] green">烽火地带模式 ›</span>
        <Link href="/operations/" className="clip-sm px-4 py-2 text-[14px] font-bold inline-flex items-center gap-2" style={{ border: "1px solid #0FF796", background: "rgba(15,247,150,.16)", color: "#0FF796" }}>
          全枪械方案<span className="mono text-[11px] opacity-80">{all.length}</span>
        </Link>
        <Link href="/operations/assault/" className="clip-sm px-4 py-2 text-[14px] font-bold inline-flex items-center gap-2" style={{ border: "1px solid #223129", background: "#0C1210", color: "#B7C7BF" }}>
          猛攻高手高操控方案<span className="mono text-[11px] opacity-80">{codesForScheme(codes, "meng").length}</span>
        </Link>
      </div>

      <div className="tier-bar-sticky mt-5">
        <TierFilterBar options={tierOptions} value={rank} onChange={setRank} />
      </div>

      <div className="mt-4 mobile-only">
        <button type="button" className="chip clip-sm" onClick={() => setFiltersOpen((v) => !v)}>
          {filtersOpen ? "收起筛选" : "筛选枪械 / 排行 / 价格"}
        </button>
      </div>
      <div className="grid gap-6 mt-6 lg:grid-cols-[270px_1fr]">
        <aside className={`panel clip corner p-5 self-start scheme-sidebar ${filtersOpen ? "open" : ""}`}>
          <div className="side-h">分类</div>
          {cats.map(([key, label, count]) => (
            <button key={key} type="button" className={`side-item ${cat === key ? "on" : ""}`} onClick={() => { setCat(key); setGunJump(null); }}>
              <span>{label}</span>
              <span className="n">{count}</span>
            </button>
          ))}
          <div className="side-h mt-6">枪械分类</div>
          <div className="flex flex-wrap gap-2">
            {["连狙", "狙击", "手枪", "弓弩"].map((item) => (
              <button key={item} type="button" className={`chip clip-sm ${weaponClass === item ? "on" : ""}`} onClick={() => setWeaponClass(weaponClass === item ? null : item)}>
                {item} <span className="mono text-[11px]">{all.filter((c) => c.weapon_class === item).length}</span>
              </button>
            ))}
          </div>
          <div className="side-h mt-6">改装方案</div>
          <div className="flex flex-wrap gap-2">
            {VARIANT_FILTERS.map((item) => (
              <button key={item} type="button" className={`chip clip-sm ${variant === item ? "on" : ""}`} onClick={() => setVariant(variant === item ? null : item)}>
                {item} <span className="mono text-[11px]">{all.filter((c) => (c.variant || "").includes(item)).length}</span>
              </button>
            ))}
          </div>
          <div className="side-h mt-6">改装价格</div>
          <div className="flex flex-wrap gap-2">
            {PRICE_FILTERS.map((item) => (
              <button key={item.key} type="button" className={`chip clip-sm mono ${price === item.key ? "on" : ""}`} onClick={() => setPrice(price === item.key ? null : item.key)}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="side-h mt-6">枪械索引</div>
          <div className="grid grid-cols-2 gap-x-2">
            {indexGroups.map(([name, rows]) => (
              <div key={name} className="contents">
                {rows.length ? <div className="col-span-2 mono text-[11px] green mt-2 mb-1 tracking-[.15em]">▸ {name}</div> : null}
                {groupByGun(rows).map((g) => (
                  <button
                    key={g.gun}
                    type="button"
                    className={`side-item ${gunJump === g.gun ? "on" : ""}`}
                    style={{ padding: "5px 8px", fontSize: 13.5 }}
                    onClick={() => {
                      setGunJump(g.gun);
                      setCat("all");
                      document.getElementById(`gun-${g.gun}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    <span className="flex items-center gap-1 min-w-0">
                      <span>{g.gun}</span>
                      <TierBadge code={g.rows[0]} />
                    </span>
                    <span className="n">{g.rows.length}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </aside>

        <div>
          <div className="panel clip-sm px-4 py-3 mb-5 flex items-center gap-3 flex-wrap">
            <div className="search clip-sm" style={{ width: 300, height: 38 }}>
              <SearchIcon />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="在全枪械方案中搜索" />
            </div>
            <span className="muted text-[13px] ml-2">已选：</span>
            <span className="chip on clip-sm">{rank ?? "全部排行"}</span>
            <FavoriteChip on={favOnly} onToggle={() => setFavOnly((v) => !v)} />
            <span className="chip clip-sm">{variant ?? "全部方案"}</span>
            <span className="ml-auto muted text-[13px]">排序：</span>
            <button type="button" className={`chip clip-sm ${sort === "sheet" ? "on" : ""}`} onClick={() => setSort("sheet")}>
              表格顺序
            </button>
            <button type="button" className={`chip clip-sm ${sort === "price" ? "on" : ""}`} onClick={() => setSort("price")}>
              价格 ↑
            </button>
          </div>
          <div className="muted text-[13px] mb-3">
            显示 {filtered.length} / {all.length} 条 · {groups.length} 把枪械
            {rank ? ` · 仅 ${rank}` : ""}
          </div>
          <AnimatePresence mode="popLayout">
            {groups.map((group, i) => (
              <motion.div
                key={`${rank ?? "all"}-${group.gun}-${group.category}`}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <GunGroupCard gun={group.gun} rows={group.rows} index={i + 1} scheme="all" />
              </motion.div>
            ))}
          </AnimatePresence>
          {!groups.length ? <div className="panel clip p-8 muted">没有符合筛选条件的改枪码。</div> : null}
        </div>
      </div>
    </motion.main>
  );
}
