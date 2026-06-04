"use client";

import { LayoutProvider, useLayout } from "@/components/providers/layout-provider";
import { AdminSidebar } from "./admin-sidebar";
import { AdminTopbar } from "./admin-topbar";

function ShellInner({ children }: { children: React.ReactNode }) {
  const { collapsed } = useLayout();

  return (
    <div className="min-h-screen bg-[var(--admin-content-bg)]">
      <AdminSidebar />
      <div
        className="flex min-h-screen flex-col transition-all duration-300"
        style={{
          paddingLeft: collapsed
            ? "var(--admin-sidebar-collapsed-width)"
            : "var(--admin-sidebar-width)"
        }}
      >
        <AdminTopbar />
        <main className="flex-1 px-6 py-8 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <LayoutProvider>
      <ShellInner>{children}</ShellInner>
    </LayoutProvider>
  );
}
