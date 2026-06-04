"use client";

import { setupListeners } from "@reduxjs/toolkit/query";
import { useEffect, useRef } from "react";
import { Provider } from "react-redux";

import { SiteBrandingProvider } from "@/components/providers/site-branding-context";
import { adminApi } from "@/store/api/adminApi";
import { makeStore, type AppStore } from "@/store/store";
import type { SiteSettingsAdmin } from "@/types/api";

export function StoreProvider({
  children,
  initialSiteBranding
}: {
  children: React.ReactNode;
  initialSiteBranding?: SiteSettingsAdmin;
}) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = makeStore();
    if (initialSiteBranding) {
      storeRef.current.dispatch(
        adminApi.util.upsertQueryData("getSiteBranding", undefined, initialSiteBranding)
      );
    }
  }

  useEffect(() => {
    if (storeRef.current) {
      return setupListeners(storeRef.current.dispatch);
    }
  }, []);

  const content = initialSiteBranding ? (
    <SiteBrandingProvider value={initialSiteBranding}>{children}</SiteBrandingProvider>
  ) : (
    children
  );

  return <Provider store={storeRef.current}>{content}</Provider>;
}
