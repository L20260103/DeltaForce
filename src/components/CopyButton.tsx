"use client";

import type { GunCode } from "@/lib/types";
import { CheckIcon, CopyIcon } from "./icons";
import { useToast } from "./ToastProvider";

export function CopyButton({
  code,
  label = "一键复制",
  height = 40,
  full = false,
}: {
  code: GunCode;
  label?: string;
  height?: number;
  full?: boolean;
}) {
  const { copiedId, copyCode } = useToast();
  const done = copiedId === code.id;
  return (
    <button
      type="button"
      className={`btn-copy clip-btn ${done ? "done" : ""}`}
      style={{ height, width: full ? "100%" : undefined }}
      onClick={() => copyCode(code)}
    >
      {done ? <CheckIcon /> : <CopyIcon />}
      <span>{done ? "已复制" : label}</span>
    </button>
  );
}
