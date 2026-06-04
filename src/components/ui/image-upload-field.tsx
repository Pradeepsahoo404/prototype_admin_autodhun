"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

import { uploadImageFile } from "@/store/api/adminApi";
import { FormField, TextInput } from "./form-field";

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "autodhun",
  required,
  error
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  required?: boolean;
  error?: string | null;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const { url } = await uploadImageFile(file, folder);
      onChange(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <FormField
      label={label}
      hint="Upload to Cloudinary or paste an image URL."
      required={required}
      error={error}
    >
      <div className="flex flex-wrap gap-3">
        <label className="admin-btn-ghost cursor-pointer">
          <Upload className="size-4" />
          {uploading ? "Uploading…" : "Upload image"}
          <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={onFile} />
        </label>
      </div>
      <TextInput
        value={value}
        placeholder="https://…"
        aria-invalid={Boolean(error)}
        className={error ? "admin-input--invalid" : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {uploadError ? <p className="text-xs text-red-400">{uploadError}</p> : null}
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mt-2 max-h-32 rounded-lg border border-[var(--color-border)] object-cover" />
      ) : null}
    </FormField>
  );
}
