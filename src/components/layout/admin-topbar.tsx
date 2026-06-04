"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Moon, PanelLeftClose, PanelLeftOpen, Sun } from "lucide-react";

import { AdminAccountMenu } from "@/components/layout/admin-account-menu";
import { useLayout } from "@/components/providers/layout-provider";
import { cn } from "@/lib/utils";
import { useGetMeQuery, useLogoutMutation } from "@/store/api/adminApi";

export function AdminTopbar() {
  const { data: me } = useGetMeQuery();
  const [logout] = useLogoutMutation();
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { collapsed, toggleSidebar, theme, toggleTheme } = useLayout();

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    if (menuOpen) {
      document.addEventListener("mousedown", onDoc);
      return () => document.removeEventListener("mousedown", onDoc);
    }
  }, [menuOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    if (menuOpen) {
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  }, [menuOpen]);

  const initial = (me?.name?.[0] ?? me?.email?.[0] ?? "A").toUpperCase();

  function handleLogout() {
    setMenuOpen(false);
    logout();
    window.location.href = "/login";
  }

  return (
    <header className="sticky top-0 z-30 flex h-[var(--admin-topbar-height)] shrink-0 items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--admin-sidebar-bg)] px-4 lg:px-6">
      {/* Left: sidebar toggle */}
      <button
        type="button"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={toggleSidebar}
        className="admin-icon-btn"
      >
        {collapsed ? (
          <PanelLeftOpen className="size-5" />
        ) : (
          <PanelLeftClose className="size-5" />
        )}
      </button>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          type="button"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          onClick={toggleTheme}
          className="admin-icon-btn"
        >
          {theme === "dark" ? (
            <Sun className="size-[18px]" />
          ) : (
            <Moon className="size-[18px]" />
          )}
        </button>

        {/* Profile */}
        <div ref={wrapRef} className="relative">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Account menu"
            onClick={() => setMenuOpen((v) => !v)}
            className={cn("admin-avatar-btn", menuOpen && "admin-avatar-btn--open")}
          >
            {me?.avatarUrl ? (
              <Image
                alt=""
                className="object-cover"
                fill
                src={me.avatarUrl}
                sizes="40px"
              />
            ) : (
              <span className="flex size-full items-center justify-center bg-[var(--color-field-bg)] text-sm font-bold text-[var(--color-primary)]">
                {initial}
              </span>
            )}
          </button>

          {menuOpen ? (
            <div className="absolute right-0 top-full z-50 pt-2">
              <AdminAccountMenu
                me={me}
                onClose={() => setMenuOpen(false)}
                onLogout={handleLogout}
              />
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
