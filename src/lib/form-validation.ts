export type FieldErrors = Record<string, string>;

export function hasFieldErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function required(value: string, label: string): string | undefined {
  if (!value.trim()) return `${label} is required.`;
  return undefined;
}

/** Standard label for slug / unique-id fields across admin forms. */
export const SLUG_FIELD_LABEL = "Slug (unique id)";

/** Hint when slug can still be set (create flow). */
export const SLUG_FIELD_HINT =
  "Enter a short unique ID using only lowercase letters, numbers, and hyphens (e.g. artist-name). No spaces. Each item needs its own slug.";

/** Extra line when slug is locked after first save. */
export const SLUG_FIELD_HINT_LOCKED =
  "Cannot be changed after the item is created — pick carefully before saving.";

export const SLUG_FIELD_HINT_COMPLIANCE =
  "Used in the public link: /compliance/your-slug. Use lowercase letters, numbers, and hyphens only (e.g. privacy-policy).";

export const SLUG_FIELD_HINT_PRESS_LOGO =
  "Unique ID for this logo (e.g. rolling-stone). Must be different for each press logo in the list.";

export const SLUG_FIELD_HINT_PLAN =
  "Unique ID for this membership plan (e.g. pro-tier). Must be different for every plan.";

export function slug(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Slug (unique id) is required.";
  if (!/^[a-z0-9-]+$/.test(trimmed)) {
    return "Use only lowercase letters, numbers, and hyphens.";
  }
  return undefined;
}

export function email(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "Enter a valid email.";
  return undefined;
}

export function phone(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Phone is required.";
  if (!/^[0-9]{7,15}$/.test(trimmed)) return "Numbers only (7–15 digits).";
  return undefined;
}
