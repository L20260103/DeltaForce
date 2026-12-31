import type { GunCode, SchemeKey } from "./types";

export const SHEETS = {
  all: "改枪码全枪械方案",
  meng: "猛攻高手高操控方案",
  hei: "黑潮爆破",
  quan: "全面战场改枪码",
} as const;

export const SCHEMES: Array<{
  key: SchemeKey;
  sheet: string;
  href: string;
  name: string;
  short: string;
  en: string;
  root: string;
  sub?: string;
}> = [
  {
    key: "all",
    sheet: SHEETS.all,
    href: "/operations/",
    name: "烽火地带模式 · 全枪械方案",
    short: "全枪械方案",
    en: "OPERATIONS",
    root: "烽火地带模式",
    sub: "全枪械方案",
  },
  {
    key: "meng",
    sheet: SHEETS.meng,
    href: "/operations/assault/",
    name: "烽火地带模式 · 猛攻高手高操控方案",
    short: "猛攻高操控",
    en: "OPERATIONS · ASSAULT",
    root: "烽火地带模式",
    sub: "猛攻高手高操控方案",
  },
  {
    key: "quan",
    sheet: SHEETS.quan,
    href: "/warfare/",
    name: "全面战场模式",
    short: "全面战场",
    en: "WARFARE",
    root: "全面战场模式",
  },
  {
    key: "hei",
    sheet: SHEETS.hei,
    href: "/black-tide/",
    name: "黑潮爆破模式",
    short: "黑潮爆破",
    en: "BLACK TIDE",
    root: "黑潮爆破模式",
  },
];

export function schemeByKey(key: string) {
  return SCHEMES.find((s) => s.key === key) ?? SCHEMES[0];
}

export function schemeOf(code: GunCode): SchemeKey {
  if (code.source_sheet === SHEETS.meng || code.sub_scheme === "猛攻高手高操控方案") {
    return "meng";
  }
  if (code.source_sheet === SHEETS.hei || code.root_mode === "黑潮爆破模式") {
    return "hei";
  }
  if (code.source_sheet === SHEETS.quan || code.root_mode === "全面战场模式") {
    return "quan";
  }
  return "all";
}

export function codesForScheme(codes: GunCode[], key: SchemeKey) {
  return codes.filter((c) => schemeOf(c) === key);
}

export const HOT_GUNS = ["MK47", "M7", "AS-VAL", "K416", "M14", "KC17", "QJB201", "PKM", "SCAR-H", "ASh-12"];
export const T0_PICKS = ["MK47", "M7", "腾龙", "M250"];
export const VARIANT_FILTERS = ["满改", "半改", "丐版", "性价比", "腰射", "消音"];
export const PRICE_FILTERS = [
  { key: "le20", label: "≤20W", test: (v: number) => v <= 200000 },
  { key: "20-40", label: "20–40W", test: (v: number) => v > 200000 && v <= 400000 },
  { key: "40-60", label: "40–60W", test: (v: number) => v > 400000 && v <= 600000 },
  { key: "ge60", label: "≥60W", test: (v: number) => v >= 600000 },
] as const;
