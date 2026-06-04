"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { AdminForm, CheckboxField, FormField, TextInput } from "@/components/ui/form-field";
import { PdfUploadField } from "@/components/ui/pdf-upload-field";
import {
  hasFieldErrors,
  required,
  slug,
  SLUG_FIELD_HINT_COMPLIANCE,
  SLUG_FIELD_HINT_LOCKED,
  SLUG_FIELD_LABEL
} from "@/lib/form-validation";
import { runWithToastThenNavigate } from "@/lib/mutation-toast";
import type { ComplianceDocumentAdmin } from "@/types/api";
import {
  useCreateComplianceDocumentMutation,
  useUpdateComplianceDocumentMutation
} from "@/store/api/adminApi";

export function ComplianceForm({
  mode,
  initial
}: {
  mode: "create" | "edit";
  initial?: ComplianceDocumentAdmin;
}) {
  const router = useRouter();
  const [create, { isLoading: creating }] = useCreateComplianceDocumentMutation();
  const [update, { isLoading: updating }] = useUpdateComplianceDocumentMutation();
  const { showToast } = useToast();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [slugValue, setSlugValue] = useState(initial?.slug ?? "");
  const [label, setLabel] = useState(initial?.label ?? "");
  const [pdfUrl, setPdfUrl] = useState(initial?.pdfUrl ?? "");
  const [fileName, setFileName] = useState(initial?.fileName ?? "");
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
    const labelError = required(label, "Display label");
    if (labelError) nextErrors.label = labelError;
    if (!pdfUrl.trim()) nextErrors.pdf = "PDF URL is required.";
    if (!fileName.trim()) nextErrors.fileName = "File name is required.";

    setFieldErrors(nextErrors);
    if (hasFieldErrors(nextErrors)) return;

    await runWithToastThenNavigate(
      showToast,
      async () => {
        if (mode === "create") {
          await create({
            slug: slugValue.trim(),
            label: label.trim(),
            pdfUrl: pdfUrl.trim(),
            fileName: fileName.trim(),
            sortOrder: Number(sortOrder),
            isActive
          }).unwrap();
        } else {
          await update({
            slug: initial!.slug,
            body: {
              label: label.trim(),
              pdfUrl: pdfUrl.trim(),
              fileName: fileName.trim(),
              sortOrder: Number(sortOrder),
              isActive
            }
          }).unwrap();
        }
      },
      mode === "create" ? "Compliance document created." : "Compliance document saved.",
      () => {
        router.push("/compliance");
        router.refresh();
      }
    );
  }

  const saving = creating || updating;

  return (
    <AdminForm className="admin-card w-full max-w-none space-y-6 p-8" onSubmit={onSubmit}>
      <div className="grid gap-5 md:grid-cols-2">
        <FormField
          label={SLUG_FIELD_LABEL}
          hint={
            mode === "edit"
              ? `${SLUG_FIELD_HINT_COMPLIANCE} ${SLUG_FIELD_HINT_LOCKED}`
              : SLUG_FIELD_HINT_COMPLIANCE
          }
          required
          error={fieldErrors.slug}
        >
          <TextInput
            disabled={mode === "edit"}
            value={slugValue}
            placeholder="corporate-policy"
            onChange={(e) => {
              setSlugValue(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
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
          <FormField label="Display label" required error={fieldErrors.label}>
            <TextInput
              value={label}
              onChange={(e) => {
                setLabel(e.target.value);
                clearError("label");
              }}
            />
          </FormField>
        </div>
      </div>

      <PdfUploadField
        label="PDF document"
        slug={mode === "edit" ? initial?.slug : slugValue}
        pdfUrl={pdfUrl}
        fileName={fileName}
        onChange={(url, name) => {
          setPdfUrl(url);
          setFileName(name);
          clearError("pdf");
          clearError("fileName");
        }}
        required
        error={fieldErrors.pdf || fieldErrors.fileName}
      />

      <CheckboxField label="Show in footer" checked={isActive} onChange={setIsActive} />

      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" className="admin-btn-primary" disabled={saving}>
          {saving ? "Saving…" : mode === "create" ? "Create document" : "Save changes"}
        </button>
        <button type="button" className="admin-btn-ghost" onClick={() => router.push("/compliance")}>
          Cancel
        </button>
      </div>
    </AdminForm>
  );
}
