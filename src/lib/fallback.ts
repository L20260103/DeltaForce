import fallback from "@/data/fallback.json";
import type { Catalog, FallbackFile, GunCode, ModeRow, ModeScheme } from "./types";
import { SHEETS } from "./schemes";

const data = fallback as FallbackFile;

const ROOT_BY_SHEET: Record<string, string> = {
  [SHEETS.all]: "烽火地带模式",
  [SHEETS.meng]: "烽火地带模式",
  [SHEETS.hei]: "黑潮爆破模式",
  [SHEETS.quan]: "全面战场模式",
};

export const FALLBACK_MODES: ModeRow[] = [
  { name: "烽火地带模式", slug: "operations", english_name: "OPERATIONS", display_order: 1 },
  { name: "黑潮爆破模式", slug: "black-tide", english_name: "BLACK TIDE", display_order: 2 },
  { name: "全面战场模式", slug: "warfare", english_name: "WARFARE", display_order: 3 },
];

export const FALLBACK_SCHEMES: ModeScheme[] = [
  { source_sheet: SHEETS.all, slug: "all", mode: "烽火地带模式", sub_scheme: "全枪械方案", display_name: "烽火地带模式", display_order: 1 },
  { source_sheet: SHEETS.meng, slug: "meng", mode: "烽火地带模式", sub_scheme: "猛攻高手高操控方案", display_name: "烽火地带模式 - 猛攻高手高操控方案", display_order: 2 },
  { source_sheet: SHEETS.hei, slug: "hei", mode: "黑潮爆破模式", sub_scheme: null, display_name: "黑潮爆破模式", display_order: 3 },
  { source_sheet: SHEETS.quan, slug: "quan", mode: "全面战场模式", sub_scheme: null, display_name: "全面战场模式", display_order: 4 },
];

export function normalizeFallback(): GunCode[] {
  return data.records.map((r) => ({
    id: r.id,
    mode: r.mode,
    root_mode: ROOT_BY_SHEET[r.sheet] ?? r.mode,
    parent_mode: r.parent_mode,
    sub_scheme: r.sub_scheme,
    category: r.category,
    gun: r.gun,
    label: r.label,
    weapon_type: r.weapon_type,
    weapon_class: r.weapon_class,
    tier: r.tier,
    tier_raw: r.tier_raw,
    price: r.price,
    price_value: r.price_value,
    variant: r.variant,
    code: r.code,
    code_gun: r.code_gun,
    code_mode: r.code_mode,
    code_id: r.code_id,
    sort_order: r.id,
    source_sheet: r.sheet,
    source_row: r.source_row,
    source_block: r.source_block,
  }));
}

export function fallbackCatalog(error?: string): Catalog {
  return {
    codes: normalizeFallback(),
    modes: FALLBACK_MODES,
    schemes: FALLBACK_SCHEMES,
    source: "fallback",
    error,
  };
}
