"use client";

import Image from "next/image";
import { useState } from "react";
import { Camera } from "lucide-react";

import { uploadImageFile } from "@/store/api/adminApi";

export function SettingsProfileHero({
  name,
  avatarUrl,
  onAvatarChange
}: {
  name: string;
  avatarUrl: string;
  onAvatarChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initial = (name?.[0] ?? "A").toUpperCase();

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { url } = await uploadImageFile(file, "admin-avatars");
      onAvatarChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="admin-settings-hero">
      <div className="admin-settings-cover" aria-hidden />
      <label className="admin-settings-cover-upload admin-btn-ghost">
        <Camera className="size-4" aria-hidden />
        {uploading ? "Uploading…" : "Update photo"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          disabled={uploading}
          onChange={onFile}
        />
      </label>
      <div className="admin-settings-hero-inner">
        <div className="admin-settings-avatar">
          {avatarUrl ? (
            <Image alt="" className="object-cover" fill src={avatarUrl} sizes="96px" />
          ) : (
            <span className="text-2xl font-bold text-[var(--color-primary)]">{initial}</span>
          )}
        </div>
      </div>
      {error ? <p className="admin-settings-hero-error">{error}</p> : null}
    </div>
  );
}
