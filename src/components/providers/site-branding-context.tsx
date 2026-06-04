"use client";

import { createContext, useContext } from "react";

import type { SiteSettingsAdmin } from "@/types/api";

const SiteBrandingContext = createContext<SiteSettingsAdmin | null>(null);

export function SiteBrandingProvider({
  value,
  children
}: {
  value: SiteSettingsAdmin;
  children: React.ReactNode;
}) {
  return <SiteBrandingContext.Provider value={value}>{children}</SiteBrandingContext.Provider>;
}

export function useSeededSiteBranding() {
  return useContext(SiteBrandingContext);
}
