import type { SiteSettingsAdmin } from "@/types/api";

export const FALLBACK_SITE_BRANDING: SiteSettingsAdmin = {
  brandName: "Autodhun",
  logoUrl: "/Autodhun_logo_white_n_green_1388x250.png",
  email: "help@autodhun.com",
  phone: "9135555656",
  addressLine1: "Near Haria Industrial Compound",
  addressLine2: "Majiwada, Thane(W) - 400 601"
};

export async function fetchSiteBranding(): Promise<SiteSettingsAdmin | null> {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

  try {
    const res = await fetch(`${base}/site-details`, {
      cache: "no-store",
      headers: { Accept: "application/json" }
    });
    if (!res.ok) return null;

    const json = (await res.json()) as { success?: boolean; data?: SiteSettingsAdmin };
    if (json?.success && json.data) {
      return json.data;
    }
  } catch {
    /* client will refetch */
  }

  return null;
}
