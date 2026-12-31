import type { GunCode } from "@/lib/types";
import { displayPrice } from "@/lib/guns";
import { schemeOf } from "@/lib/schemes";

export function CodeChip({ code, compact = false }: { code: GunCode; compact?: boolean }) {
  return (
    <div className="code clip-sm" style={compact ? { fontSize: 12.5 } : undefined} title={code.code}>
      <span className="cg">{code.code_gun}</span>
      <span className="cm">-{code.code_mode}-</span>
      <span className="cid">{code.code_id}</span>
    </div>
  );
}

export function TierBadge({ code, large = false }: { code: GunCode; large?: boolean }) {
  if (schemeOf(code) !== "all") return null;
  const style = large ? { height: 32, fontSize: 17, minWidth: 52 } : undefined;
  if (code.tier) {
    return (
      <span className={`tier tier-${code.tier}`} style={style} data-tier={code.tier}>
        {code.tier}
      </span>
    );
  }
  if (code.weapon_class) {
    return (
      <span className="tier tier-cls" style={style} data-tier={code.weapon_class}>
        {code.weapon_class}
      </span>
    );
  }
  return null;
}

export function PriceTag({ price }: { price: string | null }) {
  if (!price) return null;
  return <span className="price">{displayPrice(price)}</span>;
}

export function VariantTag({ text }: { text: string | null }) {
  if (!text) return <span className="muted">—</span>;
  return <span className="variant">{text}</span>;
}
