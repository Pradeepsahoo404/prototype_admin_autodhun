"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { SiteBrandLogo } from "@/components/layout/site-brand-logo";
import { AdminForm, FormField, TextInput } from "@/components/ui/form-field";
import { PasswordInput } from "@/components/ui/password-input";
import { useToast } from "@/components/providers/toast-provider";
import { toastFromError } from "@/lib/mutation-toast";
import { email as validateEmail, hasFieldErrors, required } from "@/lib/form-validation";
import { useLoginMutation } from "@/store/api/adminApi";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { showToast } = useToast();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function clearError(key: string) {
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: "" }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const emailError = validateEmail(email);
    if (emailError) nextErrors.email = emailError;
    const passwordError = required(password, "Password");
    if (passwordError) nextErrors.password = passwordError;
    setFieldErrors(nextErrors);
    if (hasFieldErrors(nextErrors)) return;
    try {
      await login({ email, password }).unwrap();
      const from = params.get("from") ?? "/";
      showToast({ variant: "success", message: "Signed in successfully." });
      router.replace(from);
      router.refresh();
    } catch (err) {
      showToast(toastFromError(err));
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <SiteBrandLogo
            priority
            className="admin-login-logo"
            width={120}
            height={40}
          />
          {/* <span className="admin-pill">Content admin</span> */}
        </div>

        <h1 className="admin-login-heading">Welcome back</h1>
        <p className="admin-login-lead">
          Enter your email and password to access your account.
        </p>

        <AdminForm className="admin-login-form mt-8" onSubmit={onSubmit}>
          <FormField label="Email" required error={fieldErrors.email}>
            <TextInput
              type="email"
              autoComplete="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError("email");
              }}
            />
          </FormField>

          <FormField label="Password" required error={fieldErrors.password}>
            <PasswordInput
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError("password");
              }}
            />
          </FormField>

          <button
            type="submit"
            className="admin-btn-primary admin-login-submit w-full"
            disabled={isLoading}
          >
            {isLoading ? "Signing in…" : "Log in"}
          </button>
        </AdminForm>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="admin-login-page" aria-hidden>
          <div className="admin-login-card h-[420px] max-w-[440px] animate-pulse" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
