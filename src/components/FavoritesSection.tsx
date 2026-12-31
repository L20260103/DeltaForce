"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { codesForScheme } from "@/lib/schemes";
import { FAVORITE_GUNS } from "@/lib/favorites";
import { detailHref, gunIdentity } from "@/lib/guns";
import type { GunCode } from "@/lib/types";
import { useCatalog } from "./CatalogProvider";
import { CodeChip, PriceTag, TierBadge, VariantTag } from "./CodeBits";
import { CopyButton } from "./CopyButton";
import Link from "next/link";

const MODE_ORDER = [
  { key: "all" as const, title: "烽火地带 · 全枪械方案" },
  { key: "meng" as const, title: "烽火地带 · 猛攻高手高操控" },
  { key: "quan" as const, title: "全面战场模式" },
  { key: "hei" as const, title: "黑潮爆破模式" },
];

const STORAGE_KEY = "df-favorites-open";

export function FavoritesSection() {
  const { codes } = useCatalog();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(window.localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  function toggle() {
    setOpen((current) => {
      const next = !current;
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      return next;
    });
  }

  return (
    <section className="wrap pt-8" id="favorites">
      <div className="fav-toggle-row">
        <button
          type="button"
          className={`fav-toggle clip-sm ${open ? "open" : ""}`}
          aria-expanded={open}
          aria-controls="favorites-panel"
          onClick={toggle}
        >
          <span className="fav-toggle-star">★</span>
          <span>我的常用</span>
          <span className="fav-toggle-caret">{open ? "▴" : "▾"}</span>
          <span className="fav-toggle-action">{open ? "收起" : "展开"}</span>
        </button>
        <div className="muted text-[13px]">KC17 · QJB201 · PKM</div>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id="favorites-panel"
            key="favorites-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div className="flex items-end justify-between mb-4 mt-5 gap-4 flex-wrap">
              <div>
                <div className="mono text-[11px] tracking-[.25em] green">{"// FAVORITES"}</div>
                <h2 className="text-[28px] lg:text-[34px] font-black mt-1">
                  我的<span className="green glow-text">常用</span>
                </h2>
              </div>
              <div className="muted text-[13px]">KC17 · QJB201 · PKM · 烽火地带优先，其后全面战场、黑潮爆破</div>
            </div>
            <div className="grid gap-5">
              {FAVORITE_GUNS.map((gun) => {
                const rows = codes.filter((code) => gunIdentity(code) === gun.key);
                const ranked = rows.find((code) => code.tier) ?? rows[0];
                return (
                  <article key={gun.key} className="panel clip corner panel-glow p-5 fav-card">
                    <div className="flex items-center gap-3 flex-wrap mb-4">
                      <span className="gun-name">{gun.label}</span>
                      {ranked ? <TierBadge code={ranked} /> : null}
                      <span className="muted text-[13px]">{ranked?.code_gun}</span>
                      <span className="ml-auto mono text-[12px] muted">{rows.length} 条改枪码</span>
                    </div>
                    {MODE_ORDER.map((mode) => {
                      const list = codesForScheme(rows, mode.key);
                      if (!list.length) return null;
                      return (
                        <div key={mode.key} className="fav-mode">
                          <div className="text-[13px] font-bold mb-2">
                            {mode.title} <span className="muted mono text-[12px]">{list.length} 条</span>
                          </div>
                          {list.map((row) => (
                            <FavoriteRow key={row.id} row={row} scheme={mode.key} />
                          ))}
                        </div>
                      );
                    })}
                  </article>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function FavoriteRow({ row, scheme }: { row: GunCode; scheme: "all" | "meng" | "quan" | "hei" }) {
  return (
    <div className="fav-row" data-code={row.code}>
      <div className="flex items-center gap-2 flex-wrap">
        <TierBadge code={row} />
        <VariantTag text={row.variant || row.label} />
        <PriceTag price={row.price} />
      </div>
      <CodeChip code={row} compact />
      <div className="flex items-center gap-2 justify-end">
        <Link href={detailHref(scheme, row.gun)} className="btn-ghost clip-btn" style={{ height: 40, padding: "0 12px" }}>
          详情
        </Link>
        <CopyButton code={row} />
      </div>
    </div>
  );
}
