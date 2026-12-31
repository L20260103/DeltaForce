import type { GunCode } from "./types";

const WEAPON_TYPES = [
  "复合弓",
  "紧凑突击步枪",
  "精确射手步枪",
  "突击步枪",
  "冲锋枪",
  "战斗步枪",
  "轻机枪",
  "通用机枪",
  "狙击步枪",
  "射手步枪",
  "霰弹枪",
  "杠杆式步枪",
  "杠杆步枪",
];

export function normalizeGunName(name: string) {
  let value = name.trim();
  for (const type of WEAPON_TYPES) {
    if (value.endsWith(type) && value !== type) {
      value = value.slice(0, -type.length).trim();
      break;
    }
  }
  return value.toLowerCase().replace(/[\s\-_]/g, "");
}

export function gunIdentity(code: GunCode) {
  return normalizeGunName(code.code_gun || code.gun);
}

export function sameGun(a: GunCode, b: GunCode) {
  return gunIdentity(a) === gunIdentity(b);
}

export function matchesGunQuery(code: GunCode, gun: string) {
  const target = normalizeGunName(gun);
  return (
    gunIdentity(code) === target ||
    normalizeGunName(code.gun) === target ||
    code.gun === gun ||
    code.code_gun === gun
  );
}

export function displayPrice(price: string | null | undefined) {
  if (!price) return "";
  return price.replace(/w$/i, "W");
}

export function formatPriceValue(value: number) {
  if (value >= 10000) {
    const w = Math.round(value / 1000) / 10;
    return `${w}W`;
  }
  return `${value / 1000}K`;
}

export function priceRange(codes: GunCode[]) {
  const values = codes
    .map((c) => c.price_value)
    .filter((v): v is number => v != null);
  if (!values.length) return "";
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  return lo === hi ? formatPriceValue(lo) : `${formatPriceValue(lo)} – ${formatPriceValue(hi)}`;
}

export function groupByGun(codes: GunCode[]) {
  const groups: Array<{ gun: string; category: string | null; rows: GunCode[] }> = [];
  for (const row of codes) {
    let group = groups.find((g) => g.gun === row.gun && g.category === row.category);
    if (!group) {
      group = { gun: row.gun, category: row.category, rows: [] };
      groups.push(group);
    }
    group.rows.push(row);
  }
  return groups;
}

export function uniqueGuns(codes: GunCode[]) {
  return [...new Set(codes.map((c) => c.gun))];
}

export function searchCodes(codes: GunCode[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return codes;
  return codes.filter((c) =>
    [c.gun, c.code_gun, c.variant, c.label, c.code, c.code_id, c.weapon_type, c.category, c.root_mode, c.sub_scheme, c.tier, c.weapon_class]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(q)),
  );
}

export function detailHref(scheme: string, gun: string) {
  return `/detail/?scheme=${encodeURIComponent(scheme)}&gun=${encodeURIComponent(gun)}`;
}
