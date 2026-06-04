"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  AdminForm,
  CheckboxField,
  FormField,
  TextArea,
  TextInput
} from "@/components/ui/form-field";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { useToast } from "@/components/providers/toast-provider";
import {
  hasFieldErrors,
  required,
  slug,
  SLUG_FIELD_HINT,
  SLUG_FIELD_HINT_LOCKED,
  SLUG_FIELD_LABEL
} from "@/lib/form-validation";
import { runWithToastThenNavigate } from "@/lib/mutation-toast";
import type { TestimonialAdmin } from "@/types/api";
import { useCreateTestimonialMutation, useUpdateTestimonialMutation } from "@/store/api/adminApi";

export function TestimonialForm({
  mode,
  initial
}: {
  mode: "create" | "edit";
  initial?: TestimonialAdmin;
}) {
  const router = useRouter();
  const [create, { isLoading: creating }] = useCreateTestimonialMutation();
  const [update, { isLoading: updating }] = useUpdateTestimonialMutation();
  const { showToast } = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [slugValue, setSlugValue] = useState(initial?.slug ?? "");
  const [quote, setQuote] = useState(initial?.quote ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const [avatarUrl, setAvatarUrl] = useState(initial?.avatarUrl ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);

  function clearError(key: string) {
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: "" }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const slugError = slug(slugValue);
    if (slugError) nextErrors.slug = slugError;
    const quoteError = required(quote, "Quote");
    if (quoteError) nextErrors.quote = quoteError;
    const nameError = required(name, "Name");
    if (nameError) nextErrors.name = nameError;
    const roleError = required(role, "Role / location");
    if (roleError) nextErrors.role = roleError;
    setFieldErrors(nextErrors);
    if (hasFieldErrors(nextErrors)) return;

    const body = {
      slug: slugValue.trim(),
      quote: quote.trim(),
      name: name.trim(),
      role: role.trim(),
      avatarUrl: avatarUrl || undefined,
      sortOrder: Number(sortOrder),
      isActive
    };
    const ok = await runWithToastThenNavigate(
      showToast,
      async () => {
        if (mode === "create") await create(body).unwrap();
        else await update({ slug: initial!.slug, body }).unwrap();
      },
      mode === "create" ? "Testimonial created." : "Testimonial saved.",
      () => {
        router.push("/testimonials");
        router.refresh();
      }
    );
    if (!ok) return;
  }

  return (
    <AdminForm className="admin-card w-full max-w-none space-y-6 p-8" onSubmit={onSubmit}>
      <div className="grid gap-5 md:grid-cols-2">
        <FormField
          label={SLUG_FIELD_LABEL}
          hint={
            mode === "edit"
              ? `${SLUG_FIELD_HINT} ${SLUG_FIELD_HINT_LOCKED}`
              : SLUG_FIELD_HINT
          }
          required
          error={fieldErrors.slug}
        >
          <TextInput
            disabled={mode === "edit"}
            value={slugValue}
            placeholder="creator-quote"
            onChange={(e) => {
              setSlugValue(e.target.value);
              clearError("slug");
            }}
          />
        </FormField>
        <FormField label="Sort order">
          <TextInput
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </FormField>
        <div className="md:col-span-2">
          <FormField label="Quote" required error={fieldErrors.quote}>
            <TextArea
              rows={5}
              value={quote}
              onChange={(e) => {
                setQuote(e.target.value);
                clearError("quote");
              }}
            />
          </FormField>
        </div>
        <FormField label="Name" required error={fieldErrors.name}>
          <TextInput
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError("name");
            }}
          />
        </FormField>
        <FormField label="Role / location" required error={fieldErrors.role}>
          <TextInput
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              clearError("role");
            }}
          />
        </FormField>
      </div>
      <ImageUploadField
        label="Avatar"
        value={avatarUrl}
        onChange={setAvatarUrl}
        folder="testimonials"
      />
      <CheckboxField label="Active on homepage" checked={isActive} onChange={setIsActive} />
      <div className="flex gap-3 pt-2">
        <button type="submit" className="admin-btn-primary" disabled={creating || updating}>
          {mode === "create" ? "Create" : "Save changes"}
        </button>
        <button type="button" className="admin-btn-ghost" onClick={() => router.back()}>
          Cancel
        </button>
      </div>
    </AdminForm>
  );
}
