"use client";

import Link from "next/link";
import { useState } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { AdminForm, FormField, TextInput } from "@/components/ui/form-field";
import { hasFieldErrors } from "@/lib/form-validation";
import { runWithToast } from "@/lib/mutation-toast";
import { useChangePasswordMutation } from "@/store/api/adminApi";

export default function ChangePasswordPage() {
  const { showToast } = useToast();
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!currentPassword.trim()) nextErrors.currentPassword = "Current password is required.";
    if (!newPassword.trim()) nextErrors.newPassword = "New password is required.";
    else if (newPassword.length < 8) nextErrors.newPassword = "Must be at least 8 characters.";
    if (!confirmPassword.trim()) nextErrors.confirmPassword = "Please confirm your new password.";
    setFieldErrors(nextErrors);
    if (hasFieldErrors(nextErrors)) return;

    if (newPassword !== confirmPassword) {
      setFieldErrors((p) => ({ ...p, confirmPassword: "Passwords do not match." }));
      return;
    }

    const ok = await runWithToast(
      showToast,
      () => changePassword({ currentPassword, newPassword, confirmPassword }).unwrap(),
      "Password updated successfully."
    );
    if (!ok) return;

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  return (
    <div className="admin-auth-shell">
      <div className="admin-auth-card">
        <h1 className="admin-auth-card-title">Change password</h1>
        <p className="admin-auth-card-lead">
          Strong passwords include numbers, letters, and punctuation marks. Use at least 8
          characters.
        </p>

        <AdminForm className="admin-auth-form" onSubmit={onSubmit}>
          <FormField label="Current password" required error={fieldErrors.currentPassword}>
            <TextInput
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                if (fieldErrors.currentPassword)
                  setFieldErrors((p) => ({ ...p, currentPassword: "" }));
              }}
            />
          </FormField>

          <div className="admin-auth-grid-2">
            <FormField label="New password" required error={fieldErrors.newPassword}>
              <TextInput
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (fieldErrors.newPassword) setFieldErrors((p) => ({ ...p, newPassword: "" }));
                }}
              />
            </FormField>
            <FormField label="Confirm new password" required error={fieldErrors.confirmPassword}>
              <TextInput
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword)
                    setFieldErrors((p) => ({ ...p, confirmPassword: "" }));
                }}
              />
            </FormField>
          </div>

          <button type="submit" className="admin-btn-primary w-full" disabled={isLoading}>
            {isLoading ? "Updating…" : "Update password"}
          </button>
        </AdminForm>

        <Link href="/" className="admin-auth-back">
          ← Back to dashboard
        </Link>
      </div>
    </div>
  );
}
