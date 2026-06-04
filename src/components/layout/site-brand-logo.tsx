"use client";

import Image from "next/image";

import { useSeededSiteBranding } from "@/components/providers/site-branding-context";
import { FALLBACK_SITE_BRANDING } from "@/lib/fetch-site-branding";
import { cn } from "@/lib/utils";
import { useGetSiteBrandingQuery } from "@/store/api/adminApi";

type SiteBrandLogoProps = {
  className?: string;
  imageClassName?: string;
  width?: number;
  height?: number;
  priority?: boolean;
};

export function SiteBrandLogo({
  className,
  imageClassName,
  width = 110,
  height = 38,
  priority = false
}: SiteBrandLogoProps) {
  const seeded = useSeededSiteBranding();
  const { data } = useGetSiteBrandingQuery(undefined, {
    refetchOnMountOrArgChange: true
  });
  const site = data ?? seeded ?? FALLBACK_SITE_BRANDING;
  const src = site.logoUrl.trim();

  return (
    <span className={cn("inline-flex max-w-full", className)}>
      <Image
        key={src}
        alt={site.brandName}
        className={cn("max-w-full object-contain object-left", imageClassName)}
        height={height}
        priority={priority}
        src={src}
        style={{ width: "auto", height: "auto" }}
        width={width}
      />
    </span>
  );
}
