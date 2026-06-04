import React from "react";

import { AdminSelect, type AdminSelectOption } from "@/components/ui/admin-select";
import { cn } from "@/lib/utils";

function withFieldInvalidState(children: React.ReactNode, invalid: boolean) {
  if (!invalid) return children;
  return React.Children.map(children, (child) => {
    if (!React.isValidElement<{ className?: string; "aria-invalid"?: boolean }>(child)) {
      return child;
    }
    return React.cloneElement(child, {
      className: cn(child.props.className, "admin-input--invalid"),
      "aria-invalid": true
    });
  });
}

export function AdminForm({
  className,
  children,
  ...props
}: React.FormHTMLAttributes<HTMLFormElement>) {
  return (
    <form noValidate className={className} {...props}>
      {children}
    </form>
  );
}

export function FormField({
  label,
  hint,
  children,
  className,
  required,
  error
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
  error?: string | null;
}) {
  const invalid = Boolean(error);
  return (
    <div className={cn("space-y-2", className)}>
      <label className="admin-label">
        {label}
        {required ? <span className="admin-required-mark">*</span> : null}
      </label>
      {withFieldInvalidState(children, invalid)}
      {error ? <p className="admin-field-error">{error}</p> : null}
      {hint ? <p className="text-xs text-[var(--color-muted)]">{hint}</p> : null}
    </div>
  );
}

export function TextInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("admin-input", className)} {...props} />;
}

export function TextArea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn("admin-input admin-textarea", className)} {...props} />;
}

/** @deprecated Prefer AdminSelect with an options array */
export function SelectInput({
  value,
  onChange,
  children,
  disabled,
  className
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const options: AdminSelectOption[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child) || child.type !== "option") return;
    const props = child.props as { value?: string | number; children?: React.ReactNode; disabled?: boolean };
    options.push({
      value: String(props.value ?? ""),
      label: String(props.children ?? props.value ?? ""),
      disabled: props.disabled
    });
  });

  return (
    <AdminSelect
      className={className}
      disabled={disabled}
      options={options}
      value={String(value ?? "")}
      onChange={(v) => {
        onChange?.({
          target: { value: v, name: "" }
        } as React.ChangeEvent<HTMLSelectElement>);
      }}
    />
  );
}

export function CheckboxField({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-[var(--text-body)]">
      <input
        type="checkbox"
        checked={checked}
        className="size-4 accent-[var(--color-primary)]"
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}
