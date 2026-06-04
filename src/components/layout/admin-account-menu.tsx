"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, KeyRound, Settings } from "lucide-react";

import type { AdminUser } from "@/types/api";

export function AdminAccountMenu({
  me,
  onClose,
  onLogout
}: {
  me?: AdminUser;
  onClose: () => void;
  onLogout: () => void;
}) {
  const initial = (me?.name?.[0] ?? me?.email?.[0] ?? "A").toUpperCase();

  return (
    <div role="menu" className="admin-account-menu">
      <div className="admin-account-menu-profile">
        <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--color-elevation)] ring-1 ring-[rgba(132,235,12,0.28)]">
          {me?.avatarUrl ? (
            <Image alt="" className="object-cover" fill src={me.avatarUrl} sizes="44px" />
          ) : (
            <span className="text-sm font-bold text-[var(--color-primary)]">{initial}</span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="admin-account-menu-name truncate">{me?.name ?? "Admin"}</p>
          <p className="admin-account-menu-email mt-0.5 truncate">
            {me?.email ?? "Content administrator"}
          </p>
        </div>
      </div>

      <nav className="admin-account-menu-nav" aria-label="Account">
        <Link
          href="/settings"
          role="menuitem"
          className="admin-account-menu-item"
          onClick={onClose}
        >
          <Settings className="size-[18px] shrink-0 stroke-[1.75]" aria-hidden />
          <span>Settings</span>
        </Link>
        <Link
          href="/change-password"
          role="menuitem"
          className="admin-account-menu-item"
          onClick={onClose}
        >
          <KeyRound className="size-[18px] shrink-0 stroke-[1.75]" aria-hidden />
          <span>Change password</span>
        </Link>
      </nav>

      <button type="button" role="menuitem" className="admin-account-menu-logout" onClick={onLogout}>
        <span>Logout</span>
        <ArrowRight className="size-4 shrink-0" aria-hidden />
      </button>
    </div>
  );
}
