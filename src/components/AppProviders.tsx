"use client";

import { Suspense, useEffect, useState } from "react";
import { isIosPreview } from "@/lib/iosPreview";
import { CatalogProvider } from "./CatalogProvider";
import { ToastProvider } from "./ToastProvider";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { IosApp } from "./ios/IosApp";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [ios, setIos] = useState(false);

  useEffect(() => {
    setIos(isIosPreview());
  }, []);

  return (
    <CatalogProvider>
      {ios ? (
        <Suspense fallback={null}>
          <IosApp />
        </Suspense>
      ) : (
        <ToastProvider>
          <div className="hud-bg scanlines">
            <Header />
            {children}
            <Footer />
          </div>
        </ToastProvider>
      )}
    </CatalogProvider>
  );
}
