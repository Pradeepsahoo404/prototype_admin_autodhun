"use client";

import { Plus, Trash2 } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

import { useToast } from "@/components/providers/toast-provider";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { AdminForm, FormField, TextInput } from "@/components/ui/form-field";
import { LoadingBlock } from "@/components/ui/loading-block";
import { PageHeader } from "@/components/ui/page-header";
import { ResourceTable } from "@/components/ui/resource-table";
import { isAdminQueryPending } from "@/lib/admin-query-state";
import { isAuthenticated } from "@/lib/auth";
import { formatApiError } from "@/lib/format-api-error";
import {
  hasFieldErrors,
  required,
  SLUG_FIELD_HINT_PLAN,
  SLUG_FIELD_LABEL
} from "@/lib/form-validation";
import { runWithToast } from "@/lib/mutation-toast";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";
import type { AutodhunRedPlanAdmin } from "@/types/api";
import {
  useGetAutodhunRedPlansQuery,
  useUpdateAutodhunRedPlansMutation
} from "@/store/api/adminApi";

function newPlan(index: number): AutodhunRedPlanAdmin {
  return {
    slug: `plan-${index + 1}`,
    badge: "Most Popular",
    namePrimary: "Autodhun",
    nameAccent: "Red",
    priceAmount: 5999,
    currencySymbol: "₹",
    period: "Year",
    tagline: "Designed for Artists, Music Producers & Music Labels",
    ctaLabel: "Get started",
    ctaHref: "/get-in-touch",
    benefitsIntro: "Benefits included:",
    benefits: ["Unlimited Label Access", "Keep 95% of Your Earnings"],
    sortOrder: index,
    isActive: true
  };
}

function AutodhunRedPlansPageContent() {
  const { showToast } = useToast();
  const params = useSearchParams();
  const router = useRouter();
  const mounted = useHasMounted();
  const canFetch = mounted && isAuthenticated();
  const { data, status, isError, error, refetch } = useGetAutodhunRedPlansQuery(undefined, {
    skip: !canFetch
  });
  const listPending = isAdminQueryPending(canFetch, status);
  const [update, { isLoading: saving }] = useUpdateAutodhunRedPlansMutation();

  const [sectionKicker, setSectionKicker] = useState("Pricing");
  const [sectionTitle, setSectionTitle] = useState("");
  const [plans, setPlans] = useState<AutodhunRedPlanAdmin[]>([newPlan(0)]);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [editingIdx, setEditingIdx] = useState(0);

  function planFieldKey(planIdx: number, field: string) {
    return `plan-${planIdx}-${field}`;
  }

  function clearError(key: string) {
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: "" }));
  }

  useEffect(() => {
    if (!data?.autodhunRedPlans) return;
    const doc = data.autodhunRedPlans;
    setSectionKicker(doc.sectionKicker);
    setSectionTitle(doc.sectionTitle);
    setPlans(
      doc.plans?.length
        ? doc.plans
            .map((p, i) => ({
              ...p,
              sortOrder: p.sortOrder ?? i,
              benefits: [...(p.benefits ?? [])]
            }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        : [newPlan(0)]
    );
  }, [data]);

  useEffect(() => {
    const raw = params.get("plan");
    const idx = raw ? Number(raw) : 0;
    if (!Number.isFinite(idx)) return;
    if (idx < 0 || idx >= plans.length) return;
    setEditingIdx(idx);
  }, [params, plans.length]);

  function openEditor(idx: number) {
    router.replace(`/autodhun-red-plans?plan=${idx}`);
  }

  function addPlan() {
    setPlans((prev) => {
      const next = [...prev, newPlan(prev.length)];
      return next;
    });
    const nextIdx = plans.length; // previous length becomes new index
    openEditor(nextIdx);
  }

  function removePlan(planIdx: number) {
    setPlans((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev
        .filter((_, i) => i !== planIdx)
        .map((p, i) => ({ ...p, sortOrder: i }));
      return next;
    });
    const nextEditing = Math.min(editingIdx, plans.length - 2);
    openEditor(nextEditing < 0 ? 0 : nextEditing);
  }

  function updatePlan(i: number, patch: Partial<AutodhunRedPlanAdmin>) {
    setPlans((prev) => prev.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  }

  function updateBenefit(planIdx: number, benefitIdx: number, value: string) {
    setPlans((prev) =>
      prev.map((p, i) =>
        i === planIdx
          ? {
              ...p,
              benefits: p.benefits.map((b, j) => (j === benefitIdx ? value : b))
            }
          : p
      )
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const nextErrors: Record<string, string> = {};
    const kickerError = required(sectionKicker, "Kicker");
    if (kickerError) nextErrors.sectionKicker = kickerError;
    const titleError = required(sectionTitle, "Title");
    if (titleError) nextErrors.sectionTitle = titleError;

    plans.forEach((p, i) => {
      const fields: [string, string, string][] = [
        ["slug", p.slug, SLUG_FIELD_LABEL],
        ["badge", p.badge, "Ribbon badge"],
        ["namePrimary", p.namePrimary, "Name (white part)"],
        ["nameAccent", p.nameAccent, "Name (red accent)"],
        ["currencySymbol", p.currencySymbol, "Currency symbol"],
        ["period", p.period, "Billing period"],
        ["tagline", p.tagline, "Tagline"],
        ["ctaLabel", p.ctaLabel, "CTA label"],
        ["ctaHref", p.ctaHref, "CTA link"],
        ["benefitsIntro", p.benefitsIntro, "Benefits intro"]
      ];
      for (const [key, value, label] of fields) {
        const err = required(value, label);
        if (err) nextErrors[planFieldKey(i, key)] = err;
      }
      if (!Number.isFinite(p.priceAmount) || p.priceAmount < 0) {
        nextErrors[planFieldKey(i, "priceAmount")] = "Price must be 0 or higher.";
      }
      if (p.benefits.map((b) => b.trim()).filter(Boolean).length === 0) {
        nextErrors[planFieldKey(i, "benefits")] = "Add at least one benefit.";
      }
    });

    setFieldErrors(nextErrors);
    if (hasFieldErrors(nextErrors)) {
      const firstPlanKey = Object.keys(nextErrors).find((k) => k.startsWith("plan-"));
      if (firstPlanKey) {
        const idx = Number(firstPlanKey.split("-")[1]);
        if (Number.isFinite(idx)) openEditor(idx);
      }
      return;
    }

    const cleaned = plans.map((p, i) => ({
      ...p,
      slug: p.slug.trim().toLowerCase().replace(/\s+/g, "-"),
      sortOrder: i,
      benefits: p.benefits.map((b) => b.trim()).filter(Boolean)
    }));

    const slugs = cleaned.map((p) => p.slug);
    if (new Set(slugs).size !== slugs.length) {
      showToast({ variant: "error", message: "Each plan must have a unique slug." });
      return;
    }

    const activeCount = cleaned.filter((p) => p.isActive !== false).length;
    if (activeCount === 0) {
      showToast({
        variant: "error",
        message: "At least one plan must be active (visible on the site)."
      });
      return;
    }

    await runWithToast(
      showToast,
      () =>
        update({
          sectionKicker,
          sectionTitle,
          plans: cleaned,
          isActive: true
        }).unwrap(),
      "Autodhun Red plans saved."
    );
  }

  if (!mounted) {
    return (
      <>
        <PageHeader
          title="Autodhun Red Plans"
          description="Manage one or more pricing cards on /autodhun-red/plans. Active plans appear on the site in order."
        />
        <LoadingBlock />
      </>
    );
  }

  if (!isAuthenticated()) {
    return (
      <>
        <PageHeader title="Autodhun Red Plans" />
        <AlertBanner>
          Please{" "}
          <a href="/login?from=/autodhun-red-plans" className="underline">
            sign in
          </a>
          .
        </AlertBanner>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Autodhun Red Plans"
        description="Manage one or more pricing cards on /autodhun-red/plans. Active plans appear on the site in order."
        action={
          <button type="button" className="admin-btn-primary" onClick={addPlan}>
            <Plus className="size-4" />
            Add another plan
          </button>
        }
      />

      {isError ? (
        <AlertBanner className="mb-6">
          {formatApiError(error)}
          <button type="button" className="ml-3 underline" onClick={() => refetch()}>
            Retry
          </button>
        </AlertBanner>
      ) : null}

      {listPending ? (
        <LoadingBlock />
      ) : (
      <AdminForm className="admin-card w-full max-w-none space-y-8 p-8" onSubmit={onSubmit}>
        {formError ? <AlertBanner>{formError}</AlertBanner> : null}

        <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <section className="space-y-4">
            <h2 className="admin-section-title">Section</h2>
            <FormField label="Kicker (e.g. Pricing)" required error={fieldErrors.sectionKicker}>
              <TextInput
                value={sectionKicker}
                onChange={(e) => {
                  setSectionKicker(e.target.value);
                  clearError("sectionKicker");
                }}
              />
            </FormField>
            <FormField label="Title" required error={fieldErrors.sectionTitle}>
              <TextInput
                value={sectionTitle}
                onChange={(e) => {
                  setSectionTitle(e.target.value);
                  clearError("sectionTitle");
                }}
              />
            </FormField>
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="admin-section-title">Plans</h2>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                {plans.length} plan{plans.length === 1 ? "" : "s"} ·{" "}
                {plans.filter((p) => p.isActive !== false).length} visible on site
              </p>
            </div>

            <ResourceTable
              columns={[
                { key: "name", label: "Plan" },
                { key: "price", label: "Price" },
                { key: "active", label: "Active" }
              ]}
              emptyMessage="No plans yet"
              rows={plans.map((p, idx) => ({
                id: String(idx),
                editHref: `/autodhun-red-plans?plan=${idx}`,
                deleteLabel: p.slug || `plan ${idx + 1}`,
                cells: [
                  <div key="name">
                    <p className={cn("font-semibold", idx === editingIdx ? "text-[var(--color-primary-readable)]" : "text-[var(--text-body)]")}>
                      {p.namePrimary} {p.nameAccent}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--color-muted)]">{p.slug || "no slug"}</p>
                  </div>,
                  `${p.currencySymbol}${p.priceAmount} / ${p.period}`,
                  p.isActive !== false ? "Yes" : "No"
                ],
                onDelete: plans.length <= 1 ? undefined : () => removePlan(idx)
              }))}
            />
          </section>
        </div>

        {plans[editingIdx] ? (
          <div
            className={cn(
              "space-y-4 rounded-xl border p-6",
              plans[editingIdx].isActive === false
                ? "admin-panel-muted border-[var(--color-border)] opacity-90"
                : "border-[var(--color-border)]"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[var(--color-primary-readable)]">
                Edit plan {editingIdx + 1}
                <span className="ml-2 font-normal text-[var(--color-muted)]">
                  ({plans[editingIdx].slug || "no slug"})
                </span>
              </h3>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={plans[editingIdx].isActive !== false}
                  className="accent-[var(--color-primary)]"
                  onChange={(e) => updatePlan(editingIdx, { isActive: e.target.checked })}
                />
                Visible on site
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label={SLUG_FIELD_LABEL}
                hint={SLUG_FIELD_HINT_PLAN}
                required
                error={fieldErrors[planFieldKey(editingIdx, "slug")]}
              >
                <TextInput
                  value={plans[editingIdx].slug}
                  placeholder="pro-tier"
                  onChange={(e) => {
                    updatePlan(editingIdx, { slug: e.target.value });
                    clearError(planFieldKey(editingIdx, "slug"));
                  }}
                />
              </FormField>
              <FormField
                label="Ribbon badge"
                required
                error={fieldErrors[planFieldKey(editingIdx, "badge")]}
              >
                <TextInput
                  value={plans[editingIdx].badge}
                  onChange={(e) => {
                    updatePlan(editingIdx, { badge: e.target.value });
                    clearError(planFieldKey(editingIdx, "badge"));
                  }}
                />
              </FormField>
              <FormField
                label="Name (white part)"
                required
                error={fieldErrors[planFieldKey(editingIdx, "namePrimary")]}
              >
                <TextInput
                  value={plans[editingIdx].namePrimary}
                  onChange={(e) => {
                    updatePlan(editingIdx, { namePrimary: e.target.value });
                    clearError(planFieldKey(editingIdx, "namePrimary"));
                  }}
                />
              </FormField>
              <FormField
                label="Name (red accent)"
                required
                error={fieldErrors[planFieldKey(editingIdx, "nameAccent")]}
              >
                <TextInput
                  value={plans[editingIdx].nameAccent}
                  onChange={(e) => {
                    updatePlan(editingIdx, { nameAccent: e.target.value });
                    clearError(planFieldKey(editingIdx, "nameAccent"));
                  }}
                />
              </FormField>
              <FormField
                label="Price amount (number)"
                required
                error={fieldErrors[planFieldKey(editingIdx, "priceAmount")]}
              >
                <TextInput
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={String(plans[editingIdx].priceAmount)}
                  onChange={(e) => {
                    updatePlan(editingIdx, { priceAmount: Number(e.target.value) || 0 });
                    clearError(planFieldKey(editingIdx, "priceAmount"));
                  }}
                />
              </FormField>
              <FormField
                label="Currency symbol"
                required
                error={fieldErrors[planFieldKey(editingIdx, "currencySymbol")]}
              >
                <TextInput
                  value={plans[editingIdx].currencySymbol}
                  onChange={(e) => {
                    updatePlan(editingIdx, { currencySymbol: e.target.value });
                    clearError(planFieldKey(editingIdx, "currencySymbol"));
                  }}
                />
              </FormField>
              <FormField
                label="Billing period"
                required
                error={fieldErrors[planFieldKey(editingIdx, "period")]}
              >
                <TextInput
                  value={plans[editingIdx].period}
                  onChange={(e) => {
                    updatePlan(editingIdx, { period: e.target.value });
                    clearError(planFieldKey(editingIdx, "period"));
                  }}
                />
              </FormField>
              <FormField
                label="Tagline"
                required
                error={fieldErrors[planFieldKey(editingIdx, "tagline")]}
              >
                <TextInput
                  value={plans[editingIdx].tagline}
                  onChange={(e) => {
                    updatePlan(editingIdx, { tagline: e.target.value });
                    clearError(planFieldKey(editingIdx, "tagline"));
                  }}
                />
              </FormField>
              <FormField
                label="CTA label"
                required
                error={fieldErrors[planFieldKey(editingIdx, "ctaLabel")]}
              >
                <TextInput
                  value={plans[editingIdx].ctaLabel}
                  onChange={(e) => {
                    updatePlan(editingIdx, { ctaLabel: e.target.value });
                    clearError(planFieldKey(editingIdx, "ctaLabel"));
                  }}
                />
              </FormField>
              <FormField
                label="CTA link"
                required
                error={fieldErrors[planFieldKey(editingIdx, "ctaHref")]}
              >
                <TextInput
                  value={plans[editingIdx].ctaHref}
                  onChange={(e) => {
                    updatePlan(editingIdx, { ctaHref: e.target.value });
                    clearError(planFieldKey(editingIdx, "ctaHref"));
                  }}
                />
              </FormField>
            </div>

            <FormField
              label="Benefits intro"
              required
              error={fieldErrors[planFieldKey(editingIdx, "benefitsIntro")]}
            >
              <TextInput
                value={plans[editingIdx].benefitsIntro}
                onChange={(e) => {
                  updatePlan(editingIdx, { benefitsIntro: e.target.value });
                  clearError(planFieldKey(editingIdx, "benefitsIntro"));
                }}
              />
            </FormField>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="admin-section-title text-sm font-medium">Benefits</span>
                <button
                  type="button"
                  className="admin-btn-ghost text-xs"
                  onClick={() =>
                    updatePlan(editingIdx, { benefits: ["", ...plans[editingIdx].benefits] })
                  }
                >
                  Add benefit
                </button>
              </div>
              {fieldErrors[planFieldKey(editingIdx, "benefits")] ? (
                <p className="admin-field-error">{fieldErrors[planFieldKey(editingIdx, "benefits")]}</p>
              ) : null}
              {plans[editingIdx].benefits.map((benefit, benefitIdx) => (
                <div key={benefitIdx} className="flex gap-2">
                  <TextInput
                    className="flex-1"
                    value={benefit}
                    placeholder="Benefit text"
                    onChange={(e) => {
                      updateBenefit(editingIdx, benefitIdx, e.target.value);
                      clearError(planFieldKey(editingIdx, "benefits"));
                    }}
                  />
                  <ConfirmAction
                    description={
                      <>
                        Delete this benefit? This action can’t be undone.
                      </>
                    }
                    onConfirm={() =>
                      updatePlan(editingIdx, {
                        benefits: plans[editingIdx].benefits.filter((_, j) => j !== benefitIdx)
                      })
                    }
                  >
                    {(open) => (
                      <button
                        type="button"
                        aria-label="Delete benefit"
                        className="admin-icon-action admin-icon-action--danger size-10 rounded-xl disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={plans[editingIdx].benefits.length <= 1}
                        onClick={open}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </ConfirmAction>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3 border-t border-[var(--color-border)] pt-6">
          <button type="submit" className="admin-btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save all plans"}
          </button>
        </div>
      </AdminForm>
      )}
    </>
  );
}

export default function AutodhunRedPlansPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader
            title="Autodhun Red Plans"
            description="Manage one or more pricing cards on /autodhun-red/plans. Active plans appear on the site in order."
          />
          <LoadingBlock />
        </>
      }
    >
      <AutodhunRedPlansPageContent />
    </Suspense>
  );
}
