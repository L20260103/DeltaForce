"use client";

import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { GunCode } from "@/lib/types";

type ToastState = {
  code: GunCode;
} | null;

const ToastContext = createContext<{
  copiedId: number | null;
  copyCode: (code: GunCode) => Promise<void>;
}>({
  copiedId: null,
  copyCode: async () => {},
});

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  }
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const copyCode = useCallback(async (code: GunCode) => {
    const ok = await writeClipboard(code.code);
    if (!ok) return;
    setCopiedId(code.id);
    setToast({ code });
    window.setTimeout(() => {
      setCopiedId((current) => (current === code.id ? null : current));
      setToast((current) => (current?.code.id === code.id ? null : current));
    }, 2600);
  }, []);

  const value = useMemo(() => ({ copiedId, copyCode }), [copiedId, copyCode]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {toast ? (
          <motion.div
            className="toast clip"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            style={{
              position: "fixed",
              right: 24,
              top: 88,
              zIndex: 50,
              width: "min(470px, calc(100vw - 32px))",
            }}
          >
            <div
              className="grid place-items-center rounded-full shrink-0"
              style={{
                width: 40,
                height: 40,
                background: "#0FF796",
                color: "#02140C",
                boxShadow: "0 0 20px rgba(15,247,150,.7)",
              }}
            >
              <CheckIcon />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-black text-[16px]">已复制改枪码</div>
              <div className="mono text-[12px] green mt-1 truncate">{toast.code.code}</div>
              <div className="muted text-[12px] mt-1">
                {toast.code.gun}
                {toast.code.variant ? ` · ${toast.code.variant}` : ""} · 可直接在游戏中导入
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <path d="M4 12l5 5L20 6" />
    </svg>
  );
}
