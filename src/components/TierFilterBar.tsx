"use client";

import { motion } from "framer-motion";

export type TierOption = {
  key: string;
  label: string;
  count: number;
};

export function TierFilterBar({
  options,
  value,
  onChange,
}: {
  options: TierOption[];
  value: string | null;
  onChange: (next: string | null) => void;
}) {
  return (
    <div className="tier-bar panel clip-sm" role="tablist" aria-label="按排行筛选">
      <div className="tier-bar-label">
        <span className="mono">RANK</span>
        <b>版本排行</b>
      </div>
      <div className="tier-bar-track">
        {options.map((option) => {
          const on = option.key === "all" ? !value : value === option.key;
          return (
            <button
              key={option.key}
              type="button"
              role="tab"
              aria-selected={on}
              className={`tier-seg ${on ? "on" : ""} ${option.key !== "all" ? `tier-seg-${option.key}` : ""}`}
              onClick={() => onChange(option.key === "all" ? null : option.key)}
            >
              {on ? <motion.span layoutId="tier-seg-glow" className="tier-seg-glow" transition={{ type: "spring", stiffness: 420, damping: 34 }} /> : null}
              <span className="tier-seg-text">
                {option.key === "all" ? "全部" : option.label}
                <span className="mono">{option.count}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
