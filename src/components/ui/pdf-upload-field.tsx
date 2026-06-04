"use client";

import { useState } from "react";
import { FileText, Upload } from "lucide-react";

import { uploadPdfFile } from "@/store/api/adminApi";
import { cn } from "@/lib/utils";

import { FormField, TextInput } from "./form-field";

export function PdfUploadField({
  label,
  pdfUrl,
  fileName,
  slug,
  onChange,
  required,
  error
}: {
  label: string;
  pdfUrl: string;
  fileName: string;
  slug?: string;
  onChange: (pdfUrl: string, fileName: string) => void;
  required?: boolean;
  error?: string | null;
}) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";
  const previewHref = slug ? `${apiBase}/compliance/${slug}/pdf` : pdfUrl;
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Please choose a PDF file");
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const result = await uploadPdfFile(file);
      onChange(result.url, result.fileName);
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
      hint="Upload a PDF to Cloudinary or paste a document URL."
      required={required}
      error={error}
    >
      <div className="flex flex-wrap gap-3">
        <label className="admin-btn-ghost cursor-pointer">
          <Upload className="size-4" />
          {uploading ? "Uploading…" : "Upload PDF"}
          <input
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            disabled={uploading}
            onChange={onFile}
          />
        </label>
        {pdfUrl ? (
          <a
            href={previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="admin-btn-ghost text-xs"
          >
            <FileText className="size-4" />
            Preview current
          </a>
        ) : null}
      </div>
      <TextInput
        value={pdfUrl}
        placeholder="https://res.cloudinary.com/…"
        aria-invalid={Boolean(error)}
        className={error ? "admin-input--invalid" : undefined}
        onChange={(e) => onChange(e.target.value, fileName)}
      />
      <TextInput
        className={cn("mt-2", error && "admin-input--invalid")}
        value={fileName}
        placeholder="Display file name.pdf"
        aria-invalid={Boolean(error)}
        onChange={(e) => onChange(pdfUrl, e.target.value)}
      />
      {uploadError ? <p className="text-xs text-red-400">{uploadError}</p> : null}
    </FormField>
  );
}
