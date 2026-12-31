"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { codesForScheme, HOT_GUNS, schemeByKey, schemeOf } from "@/lib/schemes";
import { FAVORITE_GUNS } from "@/lib/favorites";
import { groupByGun, gunIdentity, matchesGunQuery, normalizeGunName, searchCodes } from "@/lib/guns";
import type { GunCode, SchemeKey } from "@/lib/types";
import { appHref, isNativeApp } from "@/lib/iosPreview";
import { copyText, hapticCopy, syncStatusBar } from "@/lib/native";
import { useCatalog } from "../CatalogProvider";

type Theme = "dark" | "light";

const TABS = [
  { href: "/", label: "首页", icon: "home" },
  { href: "/operations/", label: "烽火地带", icon: "ops" },
  { href: "/warfare/", label: "全面战场", icon: "war" },
  { href: "/black-tide/", label: "黑潮爆破", icon: "tide" },
  { href: "/search/", label: "搜索", icon: "search" },
] as const;

export function IosApp() {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const { codes, loading } = useCatalog();
  const [theme, setTheme] = useState<Theme>("dark");
  const [compact, setCompact] = useState(false);
  const [sheet, setSheet] = useState<{ scheme: SchemeKey; gun: string; acrossModes?: boolean } | null>(null);
  const [hud, setHud] = useState<string | null>(null);
  const [query, setQuery] = useState(params.get("q") || "");

  useEffect(() => {
    const forced = params.get("theme");
    if (forced === "light" || forced === "dark") {
      setTheme(forced);
      void syncStatusBar(forced);
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const apply = () => {
      const next = media.matches ? "light" : "dark";
      setTheme(next);
      void syncStatusBar(next);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [params]);

  useEffect(() => {
    if (!isNativeApp()) return;
    let remove: (() => void) | undefined;
    void import("@capacitor/app").then(({ App }) =>
      App.addListener("backButton", ({ canGoBack }) => {
        if (sheet) {
          setSheet(null);
          return;
        }
        if (canGoBack) window.history.back();
        else void App.exitApp();
      }).then((handle) => {
        remove = () => {
          void handle.remove();
        };
      }),
    );
    return () => remove?.();
  }, [sheet]);

  useEffect(() => {
    if (pathname.startsWith("/detail")) {
      const scheme = (params.get("scheme") || "all") as SchemeKey;
      const gun = params.get("gun") || "";
      if (gun) setSheet({ scheme, gun });
    }
  }, [pathname, params]);

  const title = useMemo(() => {
    if (pathname.startsWith("/operations/assault")) return "猛攻高操控";
    if (pathname.startsWith("/operations")) return "烽火地带";
    if (pathname.startsWith("/warfare")) return "全面战场";
    if (pathname.startsWith("/black-tide")) return "黑潮爆破";
    if (pathname.startsWith("/search")) return "搜索";
    return "三角洲改枪码";
  }, [pathname]);

  async function copyCode(code: GunCode) {
    const ok = await copyText(code.code);
    if (!ok) return;
    await hapticCopy();
    setHud(code.gun);
    window.setTimeout(() => setHud(null), 1400);
  }

  function go(path: string) {
    router.push(appHref(path));
  }

  return (
    <div className="ios-root" data-theme={theme}>
      <header className={`ios-nav ${compact ? "compact" : ""}`}>
        <div className="ios-nav-row">
          <div className="ios-nav-title-inline">{title}</div>
        </div>
        <h1 className="ios-large-title">{title}</h1>
      </header>

      <div
        className="ios-scroll"
        onScroll={(event) => setCompact(event.currentTarget.scrollTop > 18)}
        style={{ maxHeight: "calc(100dvh - env(safe-area-inset-top))", overflow: "auto" }}
      >
        {loading ? <div className="ios-muted" style={{ padding: 16 }}>正在载入改枪码…</div> : null}
        {!loading && pathname === "/" ? (
          <HomeScreen codes={codes} onOpen={setSheet} />
        ) : null}
        {!loading && pathname.startsWith("/operations") ? (
          <OpsScreen
            codes={codes}
            assault={pathname.startsWith("/operations/assault")}
            tier={params.get("tier")}
            onTier={(tier) => go(tier ? `/operations/?tier=${tier}` : "/operations/")}
            onScheme={(next) => go(next)}
            onOpen={setSheet}
          />
        ) : null}
        {!loading && (pathname.startsWith("/warfare") || pathname.startsWith("/black-tide")) ? (
          <ModeScreen
            codes={codes}
            scheme={pathname.startsWith("/warfare") ? "quan" : "hei"}
            onOpen={setSheet}
          />
        ) : null}
        {!loading && pathname.startsWith("/search") ? (
          <SearchScreen
            codes={codes}
            query={query}
            onQuery={setQuery}
            onSubmit={() => go(query.trim() ? `/search/?q=${encodeURIComponent(query.trim())}` : "/search/")}
            onOpen={setSheet}
            onCopy={copyCode}
          />
        ) : null}
      </div>

      <nav className="ios-tabbar">
        {TABS.map((tab) => {
          const on =
            tab.href === "/"
              ? pathname === "/"
              : tab.href === "/operations/"
                ? pathname.startsWith("/operations")
                : pathname.startsWith(tab.href.replace(/\/$/, ""));
          return (
            <button key={tab.href} type="button" className={`ios-tab ${on ? "on" : ""}`} onClick={() => go(tab.href)}>
              <TabIcon name={tab.icon} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <AnimatePresence>
        {sheet ? (
          <DetailSheet
            key={`${sheet.scheme}-${sheet.gun}`}
            codes={codes}
            scheme={sheet.scheme}
            gun={sheet.gun}
            acrossModes={Boolean(sheet.acrossModes)}
            onClose={() => setSheet(null)}
            onCopy={copyCode}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {hud ? (
          <motion.div className="ios-hud" initial={{ opacity: 0, scale: 0.86 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }}>
            <div className="ios-hud-check">✓</div>
            <div style={{ fontWeight: 700 }}>已复制</div>
            <div className="ios-muted" style={{ marginTop: 4 }}>{hud}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function HomeScreen({
  codes,
  onOpen,
}: {
  codes: GunCode[];
  onOpen: (sheet: { scheme: SchemeKey; gun: string; acrossModes?: boolean }) => void;
}) {
  const all = codesForScheme(codes, "all");
  return (
    <>
      <div className="ios-section-label">我的常用</div>
      <div className="ios-group">
        {FAVORITE_GUNS.map((gun) => {
          const rows = codes.filter((code) => gunIdentity(code) === gun.key);
          const ranked = rows.find((code) => code.tier) ?? rows[0];
          return (
            <button key={gun.key} type="button" className="ios-row" onClick={() => onOpen({ scheme: "all", gun: ranked?.gun || gun.label, acrossModes: true })}>
              <div className="ios-row-main">
                <div className="ios-row-title">{gun.label}</div>
                <div className="ios-row-sub">{rows.length} 条改枪码 · 烽火地带、全面战场、黑潮爆破</div>
              </div>
              {ranked?.tier ? <span className={`ios-pill ${ranked.tier.toLowerCase()}`}>{ranked.tier}</span> : null}
              <span className="ios-chevron">›</span>
            </button>
          );
        })}
      </div>

      <div className="ios-section-label">热门</div>
      <div className="ios-hot">
        {HOT_GUNS.map((gun) => {
          const key = normalizeGunName(gun);
          const row = all.find((code) => normalizeGunName(code.gun) === key || gunIdentity(code) === key);
          return (
            <button key={gun} type="button" className="ios-chip" onClick={() => onOpen({ scheme: "all", gun: row?.gun || gun, acrossModes: true })}>
              {gun}
              {row?.tier ? <span className={`ios-pill ${row.tier.toLowerCase()}`}>{row.tier}</span> : null}
            </button>
          );
        })}
      </div>
    </>
  );
}

function OpsScreen({
  codes,
  assault,
  tier,
  onTier,
  onScheme,
  onOpen,
}: {
  codes: GunCode[];
  assault: boolean;
  tier: string | null;
  onTier: (tier: string | null) => void;
  onScheme: (path: string) => void;
  onOpen: (sheet: { scheme: SchemeKey; gun: string }) => void;
}) {
  const scheme: SchemeKey = assault ? "meng" : "all";
  const list = codesForScheme(codes, scheme);
  const tiers = ["T0", "T1", "T2"].filter((item) => list.some((row) => row.tier === item));
  const filtered = !assault && tier ? list.filter((row) => row.tier === tier) : list;
  const groups = groupByGun(filtered);

  return (
    <>
      <div className="ios-seg" style={{ marginBottom: 12 }}>
        <button type="button" className={!assault ? "on" : ""} onClick={() => onScheme("/operations/")}>
          全枪械方案
        </button>
        <button type="button" className={assault ? "on" : ""} onClick={() => onScheme("/operations/assault/")}>
          猛攻高操控
        </button>
      </div>
      {!assault ? (
        <div className="ios-seg" style={{ marginBottom: 14 }}>
          <button type="button" className={!tier ? "on" : ""} onClick={() => onTier(null)}>
            全部
          </button>
          {tiers.map((item) => (
            <button key={item} type="button" className={tier === item ? "on" : ""} onClick={() => onTier(item)}>
              {item}
            </button>
          ))}
        </div>
      ) : null}
      <div className="ios-muted" style={{ margin: "0 4px 8px" }}>
        {filtered.length} 条改枪码 · {groups.length} 把枪械
      </div>
      <GunGroups groups={groups} scheme={scheme} onOpen={onOpen} />
    </>
  );
}

function ModeScreen({
  codes,
  scheme,
  onOpen,
}: {
  codes: GunCode[];
  scheme: SchemeKey;
  onOpen: (sheet: { scheme: SchemeKey; gun: string }) => void;
}) {
  const list = codesForScheme(codes, scheme);
  const groups = groupByGun(list);
  const meta = schemeByKey(scheme);
  return (
    <>
      <div className="ios-muted" style={{ margin: "0 4px 8px" }}>
        {meta.name} · {list.length} 条改枪码 · {groups.length} 把枪械
      </div>
      <GunGroups groups={groups} scheme={scheme} onOpen={onOpen} />
    </>
  );
}

function SearchScreen({
  codes,
  query,
  onQuery,
  onSubmit,
  onOpen,
  onCopy,
}: {
  codes: GunCode[];
  query: string;
  onQuery: (value: string) => void;
  onSubmit: () => void;
  onOpen: (sheet: { scheme: SchemeKey; gun: string }) => void;
  onCopy: (code: GunCode) => void;
}) {
  const results = query.trim() ? searchCodes(codes, query) : [];
  return (
    <>
      <form
        className="ios-search"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <span>⌕</span>
        <input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="枪械、方案或改枪码" />
      </form>
      <div className="ios-muted" style={{ margin: "12px 4px 8px" }}>
        {query.trim() ? `找到 ${results.length} 条` : "输入关键词开始搜索"}
      </div>
      <div className="ios-group">
        {results.slice(0, 12).map((row) => (
          <CodeRow key={row.id} row={row} onOpen={onOpen} onCopy={onCopy} />
        ))}
      </div>
    </>
  );
}

function GunGroups({
  groups,
  scheme,
  onOpen,
}: {
  groups: Array<{ gun: string; rows: GunCode[] }>;
  scheme: SchemeKey;
  onOpen: (sheet: { scheme: SchemeKey; gun: string }) => void;
}) {
  return (
    <div className="ios-group">
      {groups.map((group) => {
        const first = group.rows[0];
        return (
          <button key={group.gun} type="button" className="ios-row" onClick={() => onOpen({ scheme, gun: group.gun })}>
            <div className="ios-row-main">
              <div className="ios-row-title">{group.gun}</div>
              <div className="ios-row-sub">
                {group.rows.length} 套方案 · {first.code_gun}
              </div>
            </div>
            {first.tier ? <span className={`ios-pill ${first.tier.toLowerCase()}`}>{first.tier}</span> : null}
            {!first.tier && first.weapon_class ? <span className="ios-pill cls">{first.weapon_class}</span> : null}
            <span className="ios-chevron">›</span>
          </button>
        );
      })}
    </div>
  );
}

function CodeRow({
  row,
  onOpen,
  onCopy,
}: {
  row: GunCode;
  onOpen: (sheet: { scheme: SchemeKey; gun: string }) => void;
  onCopy: (code: GunCode) => void;
}) {
  const scheme = schemeOf(row);
  return (
    <div className="ios-code">
      <div className="ios-code-top">
        <button type="button" className="ios-row-title" style={{ background: "none", border: 0, color: "inherit", padding: 0 }} onClick={() => onOpen({ scheme, gun: row.gun })}>
          {row.gun}
        </button>
        {row.tier ? <span className={`ios-pill ${row.tier.toLowerCase()}`}>{row.tier}</span> : null}
        <span className="ios-muted">{row.variant || row.label || schemeByKey(scheme).short}</span>
      </div>
      <div className="ios-mono">{row.code}</div>
      <div className="ios-actions">
        <button type="button" className="ios-btn" onClick={() => onCopy(row)}>
          复制
        </button>
      </div>
    </div>
  );
}

function DetailSheet({
  codes,
  scheme,
  gun,
  acrossModes = false,
  onClose,
  onCopy,
}: {
  codes: GunCode[];
  scheme: SchemeKey;
  gun: string;
  acrossModes?: boolean;
  onClose: () => void;
  onCopy: (code: GunCode) => void;
}) {
  const pool = acrossModes ? codes : codesForScheme(codes, scheme);
  const rows = pool.filter((code) => matchesGunQuery(code, gun) || code.gun === gun);
  const first = rows.find((code) => schemeOf(code) === "all") ?? rows[0];
  const modeOrder: SchemeKey[] = ["all", "meng", "quan", "hei"];
  const groups = acrossModes
    ? modeOrder
        .map((key) => ({ key, rows: rows.filter((code) => schemeOf(code) === key) }))
        .filter((group) => group.rows.length)
    : [{ key: scheme, rows }];
  return (
    <>
      <motion.button type="button" className="ios-sheet-mask" aria-label="关闭" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div className="ios-sheet" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 36 }}>
        <div className="ios-grabber" />
        <div className="ios-sheet-head">
          <div>
            <div className="ios-row-title">{first?.gun || gun}</div>
            <div className="ios-row-sub">{acrossModes ? `${rows.length} 条改枪码 · 各模式` : schemeByKey(scheme).name}</div>
          </div>
          <button type="button" className="ios-btn ghost" onClick={onClose}>
            完成
          </button>
        </div>
        <div className="ios-sheet-body">
          {groups.map((group) => (
            <div key={group.key} style={{ marginBottom: 14 }}>
              {acrossModes ? <div className="ios-section-label" style={{ marginLeft: 4 }}>{schemeByKey(group.key).name}</div> : null}
              <div className="ios-group">
                {group.rows.map((row) => (
                  <div key={row.id} className="ios-code">
                    <div className="ios-code-top">
                      {schemeOf(row) === "all" && row.tier ? <span className={`ios-pill ${row.tier.toLowerCase()}`}>{row.tier}</span> : null}
                      <span className="ios-row-title" style={{ fontSize: 16 }}>{row.variant || row.label || row.gun}</span>
                      <span className="ios-muted">{row.price || ""}</span>
                    </div>
                    <div className="ios-mono">{row.code}</div>
                    <div className="ios-actions">
                      <button type="button" className="ios-btn" onClick={() => onCopy(row)}>
                        复制改枪码
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </>
  );
}

function TabIcon({ name }: { name: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "home") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M4 11.5 12 4l8 7.5" />
        <path d="M7 10.5V20h10v-9.5" />
      </svg>
    );
  }
  if (name === "search") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4 4" />
      </svg>
    );
  }
  if (name === "war") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M4 18h16" />
        <path d="M7 18V9l5-4 5 4v9" />
      </svg>
    );
  }
  if (name === "tide") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M3 15c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2" />
        <path d="M3 10c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M5 19V8l7-4 7 4v11" />
      <path d="M9 19v-6h6v6" />
    </svg>
  );
}
