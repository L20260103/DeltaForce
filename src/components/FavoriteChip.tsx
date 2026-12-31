"use client";

export function FavoriteChip({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button type="button" className={`chip clip-sm fav-chip ${on ? "on" : ""}`} onClick={onToggle} aria-pressed={on}>
      常用
    </button>
  );
}
