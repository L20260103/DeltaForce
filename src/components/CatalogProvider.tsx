"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { fallbackCatalog } from "@/lib/fallback";
import { loadCatalog } from "@/lib/supabase";
import type { Catalog } from "@/lib/types";

type CatalogState = Catalog & { loading: boolean };

const CatalogContext = createContext<CatalogState>({
  ...fallbackCatalog(),
  loading: true,
});

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CatalogState>({
    ...fallbackCatalog(),
    codes: [],
    loading: true,
  });

  useEffect(() => {
    let alive = true;
    loadCatalog().then((catalog) => {
      if (alive) setState({ ...catalog, loading: false });
    });
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo(() => state, [state]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  return useContext(CatalogContext);
}
