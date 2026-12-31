"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useCatalog } from "./CatalogProvider";
import { SearchIcon } from "./icons";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { codes, loading } = useCatalog();
  const [open, setOpen] = useState(false);
  const [opsOpen, setOpsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const onHome = pathname === "/";
  const onOps = pathname.startsWith("/operations");
  const onHei = pathname.startsWith("/black-tide");
  const onQuan = pathname.startsWith("/warfare");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof HTMLInputElement)) {
        event.preventDefault();
        document.getElementById("global-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/search/?q=${encodeURIComponent(q)}` : "/search/");
    setOpen(false);
  }

  return (
    <header className="nav">
      <Link href="/" className="flex items-center gap-3">
        <div className="logo-mark">Δ</div>
        <div>
          <div className="text-[19px] font-black tracking-wide leading-none">
            三角洲<span className="green">改枪码库</span>
          </div>
          <div className="mono text-[10px] tracking-[.28em] muted mt-1">DELTA FORCE · LOADOUT CODES</div>
        </div>
      </Link>

      <nav className="desktop-only flex items-center gap-1">
        <Link href="/" className={`nav-link ${onHome ? "active" : ""}`}>
          首页
        </Link>
        <div className="relative">
          <button
            type="button"
            className={`nav-link ${onOps ? "active" : ""}`}
            onClick={() => setOpsOpen((v) => !v)}
          >
            烽火地带模式 <span className="muted text-[11px]">▾</span>
          </button>
          {opsOpen ? (
            <div className="panel clip-sm absolute left-0 top-full mt-2 min-w-[240px] p-2 z-40">
              <Link href="/operations/" className="side-item" onClick={() => setOpsOpen(false)}>
                全枪械方案
              </Link>
              <Link href="/operations/assault/" className="side-item" onClick={() => setOpsOpen(false)}>
                猛攻高手高操控方案
              </Link>
            </div>
          ) : null}
        </div>
        <Link href="/warfare/" className={`nav-link ${onQuan ? "active" : ""}`}>
          全面战场模式
        </Link>
        <Link href="/black-tide/" className={`nav-link ${onHei ? "active" : ""}`}>
          黑潮爆破模式
        </Link>
      </nav>

      <div className="desktop-only flex items-center gap-3">
        <form className="search clip-sm" style={{ width: 280 }} onSubmit={submit}>
          <SearchIcon />
          <input
            id="global-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索枪械 / 方案 / 改枪码"
          />
          <span className="kbd ml-auto">/</span>
        </form>
        <div className="tag clip-sm mono">共 {loading ? "…" : codes.length} 条</div>
      </div>

      <button
        type="button"
        className="mobile-only flex flex-col gap-[5px] w-6 bg-transparent border-0"
        aria-label="打开菜单"
        onClick={() => setOpen((v) => !v)}
      >
        <i className="block h-[2px] bg-[#0FF796]" />
        <i className="block h-[2px] bg-[#0FF796]" />
        <i className="block h-[2px] bg-[#0FF796] w-4" />
      </button>

      {open ? (
        <div className="mobile-only panel clip-sm absolute left-4 right-4 top-[68px] p-4 z-40">
          <form className="search clip-sm mb-3" onSubmit={submit}>
            <SearchIcon />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索枪械 / 方案 / 改枪码"
            />
          </form>
          <Link href="/" className="side-item" onClick={() => setOpen(false)}>
            首页
          </Link>
          <Link href="/operations/" className="side-item" onClick={() => setOpen(false)}>
            烽火地带 · 全枪械方案
          </Link>
          <Link href="/operations/assault/" className="side-item" onClick={() => setOpen(false)}>
            烽火地带 · 猛攻高操控
          </Link>
          <Link href="/warfare/" className="side-item" onClick={() => setOpen(false)}>
            全面战场模式
          </Link>
          <Link href="/black-tide/" className="side-item" onClick={() => setOpen(false)}>
            黑潮爆破模式
          </Link>
        </div>
      ) : null}
    </header>
  );
}
