"use client";

import Link from "next/link";
import { useCatalog } from "./CatalogProvider";

export function LoadingBlock({ label = "正在载入改枪码…" }: { label?: string }) {
  return (
    <div className="wrap py-16">
      <div className="panel clip corner p-6">
        <div className="muted mb-4">{label}</div>
        <div className="grid gap-3">
          <div className="skeleton h-10 clip-sm" />
          <div className="skeleton h-24 clip-sm" />
          <div className="skeleton h-24 clip-sm" />
          <div className="skeleton h-24 clip-sm" />
        </div>
      </div>
    </div>
  );
}

export function CatalogGate({ children }: { children: React.ReactNode }) {
  const { loading, codes, source, error } = useCatalog();
  if (loading) return <LoadingBlock />;
  if (!codes.length) {
    return (
      <div className="wrap py-16">
        <div className="panel clip corner p-8">
          <h1 className="text-[28px] font-black">无法显示改枪码</h1>
          <p className="muted mt-3">数据库暂时不可用，本地备份也没有读到数据。请稍后刷新页面。</p>
        </div>
      </div>
    );
  }
  return (
    <>
      {source === "fallback" ? (
        <div className="wrap pt-4">
          <div className="panel clip-sm px-4 py-3 text-[13px]" style={{ borderColor: "rgba(255,176,32,.45)" }}>
            线上数据库暂时无法连接，已切换到内置备份数据。{error ? `原因：${error}` : ""}
          </div>
        </div>
      ) : null}
      {children}
    </>
  );
}

export function ModeTabs({
  active,
}: {
  active: "all" | "meng" | "hei" | "quan";
}) {
  const { codes } = useCatalog();
  const items = [
    { key: "all" as const, href: "/operations/", en: "OPERATIONS", title: "烽火地带模式", sub: "└ 全枪械方案" },
    { key: "meng" as const, href: "/operations/assault/", en: "OPERATIONS · ASSAULT", title: "烽火地带模式", sub: "└ 猛攻高手高操控方案" },
    { key: "quan" as const, href: "/warfare/", en: "WARFARE", title: "全面战场模式", sub: "\u00a0" },
    { key: "hei" as const, href: "/black-tide/", en: "BLACK TIDE", title: "黑潮爆破模式", sub: "\u00a0" },
  ];
  const counts = {
    all: codes.filter((c) => c.source_sheet === "改枪码全枪械方案").length,
    meng: codes.filter((c) => c.source_sheet === "猛攻高手高操控方案").length,
    hei: codes.filter((c) => c.source_sheet === "黑潮爆破").length,
    quan: codes.filter((c) => c.source_sheet === "全面战场改枪码").length,
  };
  const guns = {
    all: new Set(codes.filter((c) => c.source_sheet === "改枪码全枪械方案").map((c) => c.gun)).size,
    meng: new Set(codes.filter((c) => c.source_sheet === "猛攻高手高操控方案").map((c) => c.gun)).size,
    hei: new Set(codes.filter((c) => c.source_sheet === "黑潮爆破").map((c) => c.gun)).size,
    quan: new Set(codes.filter((c) => c.source_sheet === "全面战场改枪码").map((c) => c.gun)).size,
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3">
      {items.map((item) => {
        const on = item.key === active;
        return (
          <Link key={item.key} href={item.href} className={`clip-sm relative p-3 lg:px-5 lg:py-4 mode-card ${on ? "on" : ""}`}>
            <div className={`mono text-[10px] tracking-[.25em] ${on ? "green" : "muted"}`}>{item.en}</div>
            <div className="text-[15px] lg:text-[19px] font-black mt-1">{item.title}</div>
            <div className={`text-[13px] mt-[2px] ${on ? "green" : "muted"}`}>{item.sub}</div>
            <div className={`mono text-[12px] mt-2 ${on ? "green" : "muted"}`}>
              {counts[item.key]} 条 · {guns[item.key]} 把枪
            </div>
            {on ? (
              <div
                className="absolute right-3 top-3 w-2 h-2 bg-[#0FF796] rotate-45"
                style={{ boxShadow: "0 0 10px #0FF796" }}
              />
            ) : null}
          </Link>
        );
      })}
    </div>
  );
}
