"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

export type AdminSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export function AdminSelect({
  value,
  onChange,
  options,
  placeholder = "Select…",
  disabled = false,
  className,
  size = "md",
  menuPlacement = "bottom",
  "aria-label": ariaLabel
}: {
  value: string;
  onChange: (value: string) => void;
  options: AdminSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  size?: "sm" | "md";
  /** Use `top` inside footers/cards with overflow clipping */
  menuPlacement?: "bottom" | "top";
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const listId = `admin-select-list-${id.replace(/:/g, "")}`;

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        className={cn(
          "admin-select-trigger",
          size === "sm" && "admin-select-trigger-sm",
          open && "admin-select-trigger-open",
          disabled && "cursor-not-allowed opacity-55"
        )}
        onClick={() => !disabled && setOpen((v) => !v)}
      >
        <span className={cn("truncate", !selected && "text-[var(--color-muted)]")}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-[var(--color-muted)] transition-transform duration-200",
            open && "rotate-180 text-[var(--color-primary)]"
          )}
          aria-hidden
        />
      </button>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          className={cn(
            "admin-select-menu",
            menuPlacement === "top" && "admin-select-menu--top"
          )}
          aria-activedescendant={selected ? `${listId}-${value}` : undefined}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  id={`${listId}-${opt.value}`}
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  className={cn(
                    "admin-select-option",
                    isSelected && "admin-select-option-selected"
                  )}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected ? <Check className="size-4 shrink-0 text-[var(--color-primary)]" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
