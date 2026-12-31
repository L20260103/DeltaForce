"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useCatalog } from "./CatalogProvider";
import { SearchIcon } from "./icons";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { codes, loading } = useCatalog();
  const [open, setOpen] = useState(false);
  const [opsOpen, setOpsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const opsRef = useRef<HTMLDivElement>(null);
  const mobileBtnRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const opsPinned = useRef(false);

  const onHome = pathname === "/";
  const onOps = pathname.startsWith("/operations");
  const onHei = pathname.startsWith("/black-tide");
  const onQuan = pathname.startsWith("/warfare");

  useEffect(() => {
    setOpen(false);
    setOpsOpen(false);
    opsPinned.current = false;
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setOpsOpen(false);
        opsPinned.current = false;
        return;
      }
      if (event.key === "/" && !(event.target instanceof HTMLInputElement)) {
        event.preventDefault();
        document.getElementById("global-search")?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (opsOpen && opsRef.current && !opsRef.current.contains(target)) {
        setOpsOpen(false);
        opsPinned.current = false;
      }
      if (
        open &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(target) &&
        mobileBtnRef.current &&
        !mobileBtnRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, opsOpen]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/search/?q=${encodeURIComponent(q)}` : "/search/");
    setOpen(false);
  }

  function closeOps() {
    setOpsOpen(false);
    opsPinned.current = false;
  }

  return (
    <header className="nav">
      <Link href="/" className="nav-brand">
        <div className="logo-mark">Δ</div>
        <div className="nav-brand-text">
          <div className="text-[19px] font-black tracking-wide leading-none">
            三角洲<span className="green">改枪码库</span>
          </div>
          <div className="mono text-[10px] tracking-[.28em] muted mt-1">DELTA FORCE · LOADOUT CODES</div>
        </div>
      </Link>

      <nav className="desktop-only nav-desktop">
        <Link href="/" className={`nav-link ${onHome ? "active" : ""}`}>
          首页
        </Link>
        <div
          className="nav-ops"
          ref={opsRef}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setOpsOpen(true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse" && !opsPinned.current) closeOps();
          }}
        >
          <button
            type="button"
            className={`nav-link ${onOps ? "active" : ""}`}
            aria-expanded={opsOpen}
            aria-haspopup="true"
            aria-controls="ops-nav-menu"
            onClick={() => {
              if (!opsOpen) {
                opsPinned.current = true;
                setOpsOpen(true);
                return;
              }
              if (!opsPinned.current) {
                opsPinned.current = true;
                return;
              }
              closeOps();
            }}
          >
            烽火地带模式 <span className="muted text-[11px]">▾</span>
          </button>
          {opsOpen ? (
            <div id="ops-nav-menu" className="panel clip-sm nav-dropdown" role="menu">
              <Link href="/operations/" className="side-item" role="menuitem" onClick={closeOps}>
                全枪械方案
              </Link>
              <Link href="/operations/assault/" className="side-item" role="menuitem" onClick={closeOps}>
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

      <div className="desktop-only nav-tools">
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
        <a
          className="android-download clip-sm"
          href="https://github.com/L20260103/DeltaForce/releases/latest/download/deltaforce.apk"
        >
          Android 下载
        </a>
      </div>

      <button
        ref={mobileBtnRef}
        type="button"
        className="mobile-only nav-burger"
        aria-label={open ? "关闭菜单" : "打开菜单"}
        aria-expanded={open}
        aria-controls="mobile-nav-menu"
        onClick={() => setOpen((v) => !v)}
      >
        <i className="block h-[2px] bg-[#0FF796]" />
        <i className="block h-[2px] bg-[#0FF796]" />
        <i className="block h-[2px] bg-[#0FF796] w-4" />
      </button>

      {open ? (
        <div id="mobile-nav-menu" ref={mobileMenuRef} className="mobile-only panel clip-sm nav-mobile-menu">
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
          <a
            className="side-item"
            href="https://github.com/L20260103/DeltaForce/releases/latest/download/deltaforce.apk"
            onClick={() => setOpen(false)}
          >
            Android 下载
          </a>
        </div>
      ) : null}
    </header>
  );
}
