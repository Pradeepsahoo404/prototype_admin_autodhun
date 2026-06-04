"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useToast } from "@/components/providers/toast-provider";
import {
  AdminForm,
  CheckboxField,
  FormField,
  SelectInput,
  TextInput
} from "@/components/ui/form-field";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import {
  hasFieldErrors,
  required,
  slug,
  SLUG_FIELD_HINT,
  SLUG_FIELD_HINT_LOCKED,
  SLUG_FIELD_LABEL
} from "@/lib/form-validation";
import { runWithToastThenNavigate } from "@/lib/mutation-toast";
import type { TeamMemberAdmin } from "@/types/api";
import { useCreateTeamMutation, useUpdateTeamMutation } from "@/store/api/adminApi";

export function TeamMemberForm({
  mode,
  initial
}: {
  mode: "create" | "edit";
  initial?: TeamMemberAdmin;
}) {
  const router = useRouter();
  const [create, { isLoading: creating }] = useCreateTeamMutation();
  const [update, { isLoading: updating }] = useUpdateTeamMutation();
  const { showToast } = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [slugValue, setSlugValue] = useState(initial?.slug ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [alt, setAlt] = useState(initial?.alt ?? "Artist portrait");
  const [column, setColumn] = useState(String(initial?.column ?? 1));
  const [height, setHeight] = useState<"md" | "xl">(initial?.height ?? "md");
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);

  const busy = creating || updating;

  function clearError(key: string) {
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: "" }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    const slugError = slug(slugValue);
    if (slugError) nextErrors.slug = slugError;
    const imageError = required(imageUrl, "Portrait image");
    if (imageError) nextErrors.imageUrl = imageError;

    const col = Number(column);
    if (![1, 3, 4, 5, 6].includes(col)) {
      nextErrors.column = "Choose 1, 3, 4, 5, or 6.";
    }
    if (height !== "md" && height !== "xl") {
      nextErrors.height = "Please choose a valid height.";
    }
    const sort = Number(sortOrder);
    if (!Number.isFinite(sort) || sort < 0) {
      nextErrors.sortOrder = "Must be 0 or higher.";
    }

    setFieldErrors(nextErrors);
    if (hasFieldErrors(nextErrors)) return;

    const body = {
      slug: slugValue.trim(),
      imageUrl: imageUrl.trim(),
      alt,
      column: col,
      height,
      sortOrder: sort,
      isActive
    };
    await runWithToastThenNavigate(
      showToast,
      async () => {
        if (mode === "create") await create(body).unwrap();
        else await update({ slug: initial!.slug, body }).unwrap();
      },
      mode === "create" ? "Team member created." : "Team member saved.",
      () => {
        router.push("/team");
        router.refresh();
      }
    );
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
            placeholder="artist-name"
            onChange={(e) => {
              setSlugValue(e.target.value);
              clearError("slug");
            }}
          />
        </FormField>
        <FormField label="Sort order" error={fieldErrors.sortOrder}>
          <TextInput
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              clearError("sortOrder");
            }}
          />
        </FormField>

        <FormField
          label="Column"
          hint="Use 1, 3, 4, 5, or 6 (not 2)."
          required
          error={fieldErrors.column}
        >
          <SelectInput
            value={column}
            onChange={(e) => {
              setColumn(e.target.value);
              clearError("column");
            }}
          >
            {[1, 3, 4, 5, 6].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectInput>
        </FormField>
        <FormField label="Height" required error={fieldErrors.height}>
          <SelectInput
            value={height}
            onChange={(e) => {
              setHeight(e.target.value as "md" | "xl");
              clearError("height");
            }}
          >
            <option value="md">Medium (260px)</option>
            <option value="xl">Tall (420px)</option>
          </SelectInput>
        </FormField>
      </div>

      <ImageUploadField
        label="Portrait image"
        value={imageUrl}
        onChange={(v) => {
          setImageUrl(v);
          clearError("imageUrl");
        }}
        folder="team"
        required
        error={fieldErrors.imageUrl}
      />
      <FormField label="Alt text">
        <TextInput value={alt} onChange={(e) => setAlt(e.target.value)} />
      </FormField>

      <CheckboxField label="Active on homepage" checked={isActive} onChange={setIsActive} />
      <div className="flex gap-3 pt-2">
        <button type="submit" className="admin-btn-primary" disabled={busy}>
          {busy ? "Saving…" : mode === "create" ? "Create" : "Save changes"}
        </button>
        <button type="button" className="admin-btn-ghost" onClick={() => router.back()}>
          Cancel
        </button>
      </div>
    </AdminForm>
  );
}
