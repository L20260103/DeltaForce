"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { codesForScheme, schemeByKey } from "@/lib/schemes";
import { groupByGun, searchCodes, uniqueGuns } from "@/lib/guns";
import type { SchemeKey } from "@/lib/types";
import { useCatalog } from "./CatalogProvider";
import { CatalogGate, ModeTabs } from "./StatusViews";
import { GunGroupCard, MobileCodeCard } from "./GunGroupCard";
import { CodeChip, VariantTag } from "./CodeBits";
import { CopyButton } from "./CopyButton";
import { SearchIcon } from "./icons";
import { useToast } from "./ToastProvider";
import { FavoriteChip } from "./FavoriteChip";
import { isFavoriteGun } from "@/lib/favorites";

export function SchemeListPage({ scheme }: { scheme: SchemeKey }) {
  return (
    <CatalogGate>
      <SchemeListContent scheme={scheme} />
    </CatalogGate>
  );
}

function SchemeListContent({ scheme }: { scheme: SchemeKey }) {
  const { codes } = useCatalog();
  const meta = schemeByKey(scheme);
  const list = codesForScheme(codes, scheme);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string | null>(null);
  const [gunJump, setGunJump] = useState<string | null>(null);
  const [chip, setChip] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [favOnly, setFavOnly] = useState(false);

  const types = useMemo(() => [...new Set(list.map((c) => c.weapon_type))], [list]);
  const mengChips = ["消音", "三倍", "倍镜", "大弹鼓", "半改"];

  const filtered = useMemo(() => {
    let rows = searchCodes(list, query);
    if (type) rows = rows.filter((c) => c.weapon_type === type);
    if (gunJump) rows = rows.filter((c) => c.gun === gunJump);
    if (chip) rows = rows.filter((c) => `${c.variant ?? ""}${c.label ?? ""}`.includes(chip));
    if (favOnly) rows = rows.filter(isFavoriteGun);
    return rows;
  }, [list, query, type, gunJump, chip, favOnly]);

  const groups = groupByGun(filtered);
  const guns = uniqueGuns(list);

  return (
    <motion.main className="wrap pt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mono text-[12px] muted">
        <Link href="/">首页</Link> <span className="mx-2">/</span>{" "}
        {scheme === "meng" ? (
          <>
            烽火地带模式 <span className="mx-2">/</span> <span className="green">猛攻高手高操控方案</span>
          </>
        ) : (
          <span className="green">{meta.root}</span>
        )}
      </div>
      <div className="mt-3 mb-6">
        <div className="mono text-[11px] tracking-[.25em] green">{`// ${meta.en}`}</div>
        <h1 className="text-[32px] lg:text-[40px] font-black leading-none mt-1">
          <span className="green glow-text">{scheme === "meng" ? "猛攻高手高操控方案" : meta.root}</span> 改枪码
        </h1>
        <div className="muted mt-3">
          {list.length} 条改枪码 · {guns.length} 把枪械
          {scheme === "hei" ? " · 每把枪一套推荐改装" : ""}
        </div>
      </div>

      {scheme === "meng" ? (
        <div className="flex items-center gap-3 mb-5 flex-wrap desktop-only">
          <span className="mono text-[11px] tracking-[.2em] green">烽火地带模式 ›</span>
          <Link href="/operations/" className="clip-sm px-4 py-2 text-[14px] font-bold" style={{ border: "1px solid #223129", background: "#0C1210", color: "#B7C7BF" }}>
            全枪械方案
          </Link>
          <Link href="/operations/assault/" className="clip-sm px-4 py-2 text-[14px] font-bold" style={{ border: "1px solid #0FF796", background: "rgba(15,247,150,.16)", color: "#0FF796" }}>
            猛攻高手高操控方案
          </Link>
        </div>
      ) : null}
      <div className="mb-6">
        <ModeTabs active={scheme} />
      </div>

      <div className="mb-4 mobile-only">
        <button type="button" className="chip clip-sm" onClick={() => setFiltersOpen((v) => !v)}>
          {filtersOpen ? "收起筛选" : "筛选枪械类型"}
        </button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
        <aside className={`panel clip corner p-5 self-start scheme-sidebar ${filtersOpen ? "open" : ""}`}>
          <div className="side-h">枪械类型</div>
          <button type="button" className={`side-item ${!type ? "on" : ""}`} onClick={() => setType(null)}>
            <span>全部</span>
            <span className="n">{list.length}</span>
          </button>
          {types.map((item) => (
            <button key={item} type="button" className={`side-item ${type === item ? "on" : ""}`} onClick={() => setType(item)}>
              <span>{item}</span>
              <span className="n">{list.filter((c) => c.weapon_type === item).length}</span>
            </button>
          ))}
          <div className="side-h mt-6">枪械</div>
          <div className="grid grid-cols-2 gap-x-2">
            {uniqueGuns(list).map((gun) => (
              <button
                key={gun}
                type="button"
                className={`side-item ${gunJump === gun ? "on" : ""}`}
                style={{ padding: "5px 8px", fontSize: 13 }}
                onClick={() => setGunJump(gunJump === gun ? null : gun)}
              >
                <span>{gun}</span>
                <span className="n">{list.filter((c) => c.gun === gun).length}</span>
              </button>
            ))}
          </div>
        </aside>

        <div>
          <div className="panel clip-sm px-4 py-3 mb-5 flex items-center gap-3 flex-wrap">
            <div className="search clip-sm" style={{ width: 300, height: 38 }}>
              <SearchIcon />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索枪械 / 改装样式" />
            </div>
            {scheme === "meng"
              ? ["全部", ...mengChips].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`chip clip-sm ${(item === "全部" && !chip) || chip === item ? "on" : ""}`}
                    onClick={() => setChip(item === "全部" ? null : item)}
                  >
                    {item}
                  </button>
                ))
              : types.slice(0, 8).map((item) => (
                  <button key={item} type="button" className={`chip clip-sm ${type === item ? "on" : ""}`} onClick={() => setType(type === item ? null : item)}>
                    {item} <span className="mono text-[11px]">{list.filter((c) => c.weapon_type === item).length}</span>
                  </button>
                ))}
            <FavoriteChip on={favOnly} onToggle={() => setFavOnly((v) => !v)} />
            <span className="ml-auto muted text-[13px]">
              显示 {filtered.length} / {list.length} 条
            </span>
          </div>

          {scheme === "hei" ? <HeiTable rows={filtered} /> : null}
          {scheme !== "hei"
            ? groups.map((group, i) => (
                <GunGroupCard key={group.gun} gun={group.gun} rows={group.rows} index={i + 1} scheme={scheme} />
              ))
            : null}

          <div className="mobile-only">
            {scheme === "hei"
              ? filtered.map((row, i) => <MobileCodeCard key={row.id} code={row} index={i + 1} scheme={scheme} />)
              : null}
          </div>

          {!filtered.length ? <div className="panel clip p-8 muted">没有符合筛选条件的改枪码。</div> : null}
        </div>
      </div>
    </motion.main>
  );
}

function HeiTable({ rows }: { rows: ReturnType<typeof codesForScheme> }) {
  const { copiedId } = useToast();
  return (
    <div className="panel clip corner desktop-only">
      <div className="row text-[12px] muted tracking-[.12em] hei-grid" style={{ borderTop: 0 }}>
        <div>#</div>
        <div>枪械名称</div>
        <div>改装样式</div>
        <div>枪种</div>
        <div>改枪码</div>
        <div />
      </div>
      {rows.map((row, i) => (
        <div key={row.id} className={`row hei-grid ${copiedId === row.id ? "copied" : ""}`} data-code={row.code}>
          <div className="idx">{String(i + 1).padStart(2, "0")}</div>
          <div className="font-black text-[17px]">{row.gun}</div>
          <div>
            <VariantTag text={row.variant} />
          </div>
          <div className="muted text-[13px]">{row.weapon_type}</div>
          <CodeChip code={row} />
          <div className="flex justify-end">
            <CopyButton code={row} />
          </div>
        </div>
      ))}
    </div>
  );
}
