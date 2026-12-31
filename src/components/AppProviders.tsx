"use client";

import { CatalogProvider } from "./CatalogProvider";
import { ToastProvider } from "./ToastProvider";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <CatalogProvider>
      <ToastProvider>
        <div className="hud-bg scanlines">
          <Header />
          {children}
          <Footer />
        </div>
      </ToastProvider>
    </CatalogProvider>
  );
}
