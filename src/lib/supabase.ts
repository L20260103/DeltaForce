import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./config";
import { fallbackCatalog } from "./fallback";
import type { Catalog, GunCode, ModeRow, ModeScheme } from "./types";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function fetchAllCodes(): Promise<GunCode[]> {
  const pageSize = 1000;
  const rows: GunCode[] = [];
  for (let from = 0; from < 5000; from += pageSize) {
    const { data, error } = await supabase
      .from("gun_codes")
      .select(
        "id,mode,root_mode,parent_mode,sub_scheme,category,gun,label,weapon_type,weapon_class,tier,tier_raw,price,price_value,variant,code,code_gun,code_mode,code_id,sort_order,source_sheet,source_row,source_block",
      )
      .order("sort_order", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    const chunk = (data ?? []) as GunCode[];
    rows.push(...chunk);
    if (chunk.length < pageSize) break;
  }
  return rows;
}

export async function loadCatalog(): Promise<Catalog> {
  try {
    const [codes, modesRes, schemesRes] = await Promise.all([
      fetchAllCodes(),
      supabase.from("modes").select("name,slug,english_name,display_order").order("display_order"),
      supabase
        .from("mode_schemes")
        .select("source_sheet,slug,mode,sub_scheme,display_name,display_order")
        .order("display_order"),
    ]);
    if (modesRes.error) throw modesRes.error;
    if (schemesRes.error) throw schemesRes.error;
    if (!codes.length) throw new Error("线上数据为空");
    return {
      codes,
      modes: (modesRes.data ?? []) as ModeRow[],
      schemes: (schemesRes.data ?? []) as ModeScheme[],
      source: "supabase",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "无法连接数据库";
    return fallbackCatalog(message);
  }
}
