import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

type DashboardStatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  href?: string;
  accent?: "default" | "alert" | "success";
  loading?: boolean;
};

export function DashboardStatCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  accent = "default",
  loading
}: DashboardStatCardProps) {
  const content = (
    <>
      <div
        className={cn(
          "admin-dash-stat-icon",
          accent === "alert" && "admin-dash-stat-icon--alert",
          accent === "success" && "admin-dash-stat-icon--success"
        )}
      >
        <Icon className="size-5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="admin-dash-stat-label">{label}</p>
        <p className={cn("admin-dash-stat-value", loading && "animate-pulse opacity-60")}>
          {loading ? "—" : value}
        </p>
        {hint ? <p className="admin-dash-stat-hint">{hint}</p> : null}
      </div>
    </>
  );

  const className = cn(
    "admin-dash-stat",
    href && "admin-dash-stat--link group"
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
