import { gunIdentity, normalizeGunName } from "./guns";
import type { GunCode } from "./types";

export const FAVORITE_GUNS = [
  { key: "kc17", label: "KC17" },
  { key: "qjb201", label: "QJB201" },
  { key: "pkm", label: "PKM" },
] as const;

export function isFavoriteGun(code: GunCode) {
  const keys = new Set<string>(FAVORITE_GUNS.map((gun) => gun.key));
  return keys.has(gunIdentity(code)) || keys.has(normalizeGunName(code.gun));
}

export function favoriteLabel(code: GunCode) {
  const key = gunIdentity(code);
  return FAVORITE_GUNS.find((gun) => gun.key === key)?.label ?? code.gun;
}
