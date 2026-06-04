"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SiteBrandLogo } from "@/components/layout/site-brand-logo";
import { useLayout } from "@/components/providers/layout-provider";
import { adminNavSections } from "@/config/nav";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function AdminSidebar() {
  const pathname = usePathname();
  const { collapsed } = useLayout();

  return (
    <aside
      className="admin-sidebar-shell fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[var(--color-border)] bg-[var(--admin-sidebar-bg)] transition-all duration-300 overflow-hidden"
      style={{
        width: collapsed
          ? "var(--admin-sidebar-collapsed-width)"
          : "var(--admin-sidebar-width)"
      }}
    >
      <div
        className={cn(
          "flex h-[var(--admin-topbar-height)] shrink-0 items-center border-b border-[var(--color-border)] transition-all duration-300",
          collapsed ? "justify-center px-0" : "px-5"
        )}
      >
        {collapsed ? (
          <Link href="/" className="outline-offset-4" title="Autodhun admin">
            <SiteBrandLogo
              priority
              className="max-w-[40px]"
              imageClassName="max-h-8 w-auto"
              width={40}
              height={32}
            />
          </Link>
        ) : (
          <Link href="/" className="outline-offset-4">
            <SiteBrandLogo priority className="w-[110px]" width={110} height={38} />
          </Link>
        )}
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden py-3">
        <nav className={cn("flex flex-col", collapsed ? "gap-1 px-2" : "gap-4 px-3")}>
          {adminNavSections.map((section, sectionIndex) => (
            <div key={section.id} className="flex flex-col gap-0.5">
              {!collapsed ? (
                <p
                  className={cn(
                    "admin-nav-section-label",
                    sectionIndex === 0 && "!mt-0"
                  )}
                >
                  {section.label}
                </p>
              ) : sectionIndex > 0 ? (
                <div className="my-1 border-t border-[var(--color-border)]" aria-hidden />
              ) : null}

              {section.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    title={collapsed ? label : undefined}
                    className={cn(
                      "admin-sidebar-item",
                      collapsed && "admin-sidebar-item--collapsed",
                      active && "admin-sidebar-item--active"
                    )}
                  >
                    <Icon className="admin-sidebar-item-icon" aria-hidden />
                    {!collapsed ? (
                      <span className="truncate text-sm font-medium leading-snug">{label}</span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
