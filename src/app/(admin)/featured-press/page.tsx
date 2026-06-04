"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { AdminForm, FormField, TextInput } from "@/components/ui/form-field";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/loading-block";
import { formatApiError } from "@/lib/format-api-error";
import { runWithToast } from "@/lib/mutation-toast";
import {
  hasFieldErrors,
  required,
  SLUG_FIELD_HINT_PRESS_LOGO,
  SLUG_FIELD_LABEL
} from "@/lib/form-validation";
import type { PressLogoAdmin } from "@/types/api";
import { useGetFeaturedPressQuery, useUpdateFeaturedPressMutation } from "@/store/api/adminApi";

const emptyLogo = (): PressLogoAdmin => ({
  slug: "",
  name: "",
  src: "",
  width: 200,
  height: 36,
  sortOrder: 0
});

export default function FeaturedPressPage() {
  const { showToast } = useToast();
  const { data, isLoading } = useGetFeaturedPressQuery();
  const [update, { isLoading: saving }] = useUpdateFeaturedPressMutation();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [titleLine1, setTitleLine1] = useState("");
  const [titleLine2, setTitleLine2] = useState("");
  const [logos, setLogos] = useState<PressLogoAdmin[]>([]);

  useEffect(() => {
    if (data?.featuredPress) {
      setTitleLine1(data.featuredPress.titleLine1);
      setTitleLine2(data.featuredPress.titleLine2);
      setLogos(data.featuredPress.logos ?? []);
    }
  }, [data]);

  function clearError(key: string) {
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: "" }));
  }

  function updateLogo(i: number, patch: Partial<PressLogoAdmin>) {
    setLogos((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const nextErrors: Record<string, string> = {};
    const line1Error = required(titleLine1, "Title line 1");
    if (line1Error) nextErrors.titleLine1 = line1Error;
    const line2Error = required(titleLine2, "Title line 2");
    if (line2Error) nextErrors.titleLine2 = line2Error;

    logos.forEach((logo, i) => {
      const slugError = required(logo.slug, `Logo ${i + 1} slug`);
      if (slugError) nextErrors[`logo-${i}-slug`] = slugError;
      const nameError = required(logo.name, `Logo ${i + 1} name`);
      if (nameError) nextErrors[`logo-${i}-name`] = nameError;
      const srcError = required(logo.src, `Logo ${i + 1} image`);
      if (srcError) nextErrors[`logo-${i}-src`] = srcError;
    });

    setFieldErrors(nextErrors);
    if (hasFieldErrors(nextErrors)) return;

    await runWithToast(
      showToast,
      () => update({ titleLine1, titleLine2, logos }).unwrap(),
      "Featured press saved."
    );
  }

  if (isLoading) return <LoadingBlock />;

  return (
    <>
      <PageHeader
        title="Featured Press"
        description="Homepage press bar — title lines and logo list (single document, no per-logo delete API)."
      />
      <AdminForm className="admin-card w-full max-w-none space-y-6 p-8" onSubmit={onSubmit}>
        {error ? <AlertBanner>{error}</AlertBanner> : null}
        <FormField label="Title line 1" required error={fieldErrors.titleLine1}>
          <TextInput
            value={titleLine1}
            onChange={(e) => {
              setTitleLine1(e.target.value);
              clearError("titleLine1");
            }}
          />
        </FormField>
        <FormField label="Title line 2" required error={fieldErrors.titleLine2}>
          <TextInput
            value={titleLine2}
            onChange={(e) => {
              setTitleLine2(e.target.value);
              clearError("titleLine2");
            }}
          />
        </FormField>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="admin-section-title">Logos</h2>
            <button
              type="button"
              className="admin-btn-ghost text-xs"
              onClick={() => setLogos((p) => [emptyLogo(), ...p])}
            >
              Add logo
            </button>
          </div>
          {logos.map((logo, i) => (
            <div
              key={i}
              className="space-y-3 rounded-xl border border-[var(--color-border)] p-4"
            >
              <div className="flex justify-between">
                <span className="text-xs text-[var(--color-muted)]">Logo {i + 1}</span>
                <ConfirmAction
                  description={
                    <>
                      Delete{" "}
                      <span className="font-semibold text-[var(--text-body)]">
                        {logo.slug || logo.name || `logo ${i + 1}`}
                      </span>
                      ? This action can’t be undone.
                    </>
                  }
                  onConfirm={() => setLogos((p) => p.filter((_, idx) => idx !== i))}
                >
                  {(open) => (
                    <button
                      type="button"
                      aria-label="Delete logo"
                      className="admin-icon-action admin-icon-action--danger size-9"
                      onClick={open}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </ConfirmAction>
              </div>
              <FormField
                label={SLUG_FIELD_LABEL}
                hint={SLUG_FIELD_HINT_PRESS_LOGO}
                required
                error={fieldErrors[`logo-${i}-slug`]}
              >
                <TextInput
                  value={logo.slug}
                  placeholder="rolling-stone"
                  onChange={(e) => {
                    updateLogo(i, { slug: e.target.value });
                    clearError(`logo-${i}-slug`);
                  }}
                />
              </FormField>
              <FormField label="Name" required error={fieldErrors[`logo-${i}-name`]}>
                <TextInput
                  value={logo.name}
                  onChange={(e) => {
                    updateLogo(i, { name: e.target.value });
                    clearError(`logo-${i}-name`);
                  }}
                />
              </FormField>
              <FormField label="Image src (path or URL)" required error={fieldErrors[`logo-${i}-src`]}>
                <TextInput
                  value={logo.src}
                  onChange={(e) => {
                    updateLogo(i, { src: e.target.value });
                    clearError(`logo-${i}-src`);
                  }}
                />
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Width">
                  <TextInput
                    type="number"
                    value={logo.width}
                    onChange={(e) => updateLogo(i, { width: Number(e.target.value) })}
                  />
                </FormField>
                <FormField label="Height">
                  <TextInput
                    type="number"
                    value={logo.height}
                    onChange={(e) => updateLogo(i, { height: Number(e.target.value) })}
                  />
                </FormField>
              </div>
            </div>
          ))}
        </div>

        <button type="submit" className="admin-btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save featured press"}
        </button>
      </AdminForm>
    </>
  );
}
