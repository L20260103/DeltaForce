export type GunCode = {
  id: number;
  mode: string;
  root_mode: string;
  parent_mode: string | null;
  sub_scheme: string | null;
  category: string | null;
  gun: string;
  label: string | null;
  weapon_type: string;
  weapon_class: string | null;
  tier: string | null;
  tier_raw: string | null;
  price: string | null;
  price_value: number | null;
  variant: string | null;
  code: string;
  code_gun: string;
  code_mode: string;
  code_id: string;
  sort_order: number;
  source_sheet: string;
  source_row: number;
  source_block: string | null;
};

export type ModeRow = {
  name: string;
  slug: string;
  english_name: string;
  display_order: number;
};

export type ModeScheme = {
  source_sheet: string;
  slug: string;
  mode: string;
  sub_scheme: string | null;
  display_name: string;
  display_order: number;
};

export type SchemeKey = "all" | "meng" | "hei" | "quan";

export type Catalog = {
  codes: GunCode[];
  modes: ModeRow[];
  schemes: ModeScheme[];
  source: "supabase" | "fallback";
  error?: string;
};

export type FallbackFile = {
  total: number;
  counts: Record<string, number>;
  records: Array<{
    id: number;
    sheet: string;
    mode: string;
    parent_mode: string | null;
    sub_scheme: string | null;
    category: string | null;
    source_row: number;
    source_block: string | null;
    gun: string;
    label: string | null;
    tier: string | null;
    weapon_class: string | null;
    tier_raw: string | null;
    price: string | null;
    price_value: number | null;
    variant: string | null;
    code: string;
    code_gun: string;
    code_mode: string;
    code_id: string;
    weapon_type: string;
  }>;
};
