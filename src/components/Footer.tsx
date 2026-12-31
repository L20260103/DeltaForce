"use client";

import { useCatalog } from "./CatalogProvider";

export function Footer() {
  const { codes, source, error } = useCatalog();
  return (
    <footer className="wrap py-6 text-[13px] muted flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-t border-[#1F2C26] mt-10 relative z-[1]">
      <div>
        改枪码来自整理表格 · 烽火地带模式（全枪械方案 + 猛攻高手高操控方案）· 全面战场模式 · 黑潮爆破模式 · 共{" "}
        {codes.length || 380} 条
        {source === "fallback" ? " · 当前使用本地备份数据" : ""}
        {error ? `（${error}）` : ""}
      </div>
      <div className="mono tracking-[.2em] text-[11px]">DELTA FORCE // LOADOUT DATABASE</div>
    </footer>
  );
}
