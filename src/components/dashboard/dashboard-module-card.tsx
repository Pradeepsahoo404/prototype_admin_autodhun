import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type DashboardModuleCardProps = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  meta?: string;
};

export function DashboardModuleCard({
  href,
  label,
  description,
  icon: Icon,
  meta
}: DashboardModuleCardProps) {
  return (
    <Link href={href} className="admin-dash-module group">
      <div className="admin-dash-module-icon">
        <Icon className="size-5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="admin-dash-module-title">{label}</h3>
          <ArrowUpRight
            className="size-4 shrink-0 text-[var(--text-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-primary-readable)]"
            aria-hidden
          />
        </div>
        <p className="admin-dash-module-desc">{description}</p>
        {meta ? <p className="admin-dash-module-meta">{meta}</p> : null}
      </div>
    </Link>
  );
}
