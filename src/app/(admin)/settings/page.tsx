"use client";

import { useEffect, useState } from "react";
import { Upload } from "lucide-react";

import { useToast } from "@/components/providers/toast-provider";
import { SettingsProfileHero } from "@/components/settings/settings-profile-hero";
import { AlertBanner } from "@/components/ui/alert-banner";
import { AdminForm, FormField, TextInput } from "@/components/ui/form-field";
import {
  email as validateEmail,
  hasFieldErrors,
  phone as validatePhone,
  required
} from "@/lib/form-validation";
import { LoadingBlock } from "@/components/ui/loading-block";
import { isAdminQueryPending } from "@/lib/admin-query-state";
import { isAuthenticated } from "@/lib/auth";
import { formatApiError } from "@/lib/format-api-error";
import { runWithToast } from "@/lib/mutation-toast";
import { useHasMounted } from "@/lib/use-has-mounted";
import { uploadImageFile } from "@/store/api/adminApi";
import {
  useGetSettingsQuery,
  useUpdateProfileMutation,
  useUpdateSiteSettingsMutation
} from "@/store/api/adminApi";

const DEFAULT_SITE = {
  brandName: "Autodhun",
  logoUrl: "/Autodhun_logo_white_n_green_1388x250.png",
  email: "help@autodhun.com",
  phone: "9135555656",
  addressLine1: "Near Haria Industrial Compound",
  addressLine2: "Majiwada, Thane(W) - 400 601"
};

function FooterLogoField({
  value,
  onChange
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { url } = await uploadImageFile(file, "site-logo");
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <FormField
      label="Footer logo"
      hint="Upload to Cloudinary or paste an image URL."
      className="admin-settings-field-full"
    >
      <label className="admin-btn-ghost mb-3 inline-flex cursor-pointer">
        <Upload className="size-4" />
        {uploading ? "Uploading…" : "Upload image"}
        <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={onFile} />
      </label>
      <TextInput value={value} placeholder="/Autodhun_logo_white_n_green_1388x250.png" onChange={(e) => onChange(e.target.value)} />
      {error ? <p className="mt-2 text-xs text-red-400">{error}</p> : null}
      {value ? (
        <div className="admin-settings-logo-preview">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Footer logo preview" />
        </div>
      ) : null}
    </FormField>
  );
}

export default function SettingsPage() {
  const { showToast } = useToast();
  const mounted = useHasMounted();
  const canFetch = mounted && isAuthenticated();
  const { data, status, isError, error, refetch } = useGetSettingsQuery(undefined, {
    skip: !canFetch
  });
  const listPending = isAdminQueryPending(canFetch, status);
  const [updateProfile, { isLoading: savingProfile }] = useUpdateProfileMutation();
  const [updateSite, { isLoading: savingSite }] = useUpdateSiteSettingsMutation();

  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [brandName, setBrandName] = useState(DEFAULT_SITE.brandName);
  const [logoUrl, setLogoUrl] = useState(DEFAULT_SITE.logoUrl);
  const [email, setEmail] = useState(DEFAULT_SITE.email);
  const [phone, setPhone] = useState(DEFAULT_SITE.phone);
  const [addressLine1, setAddressLine1] = useState(DEFAULT_SITE.addressLine1);
  const [addressLine2, setAddressLine2] = useState(DEFAULT_SITE.addressLine2);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!data) return;
    if (data.profile) {
      setName(data.profile.name);
      setAvatarUrl(data.profile.avatarUrl ?? "");
      setProfileEmail(data.profile.email);
    }
    const site = data.site ?? DEFAULT_SITE;
    setBrandName(site.brandName);
    setLogoUrl(site.logoUrl);
    setEmail(site.email);
    setPhone(site.phone);
    setAddressLine1(site.addressLine1);
    setAddressLine2(site.addressLine2);
  }, [data]);

  async function onProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const nameError = required(name, "Display name");
    if (nameError) nextErrors.name = nameError;
    setFieldErrors((prev) => ({ ...prev, ...nextErrors }));
    if (hasFieldErrors(nextErrors)) return;
    await runWithToast(
      showToast,
      () => updateProfile({ name, avatarUrl: avatarUrl || "" }).unwrap(),
      "Profile saved."
    );
  }

  async function onSiteSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const brandError = required(brandName, "Brand name");
    if (brandError) nextErrors.brandName = brandError;
    const emailError = validateEmail(email);
    if (emailError) nextErrors.email = emailError;
    const phoneError = validatePhone(phone);
    if (phoneError) nextErrors.phone = phoneError;
    const line1Error = required(addressLine1, "Address line 1");
    if (line1Error) nextErrors.addressLine1 = line1Error;
    const line2Error = required(addressLine2, "Address line 2");
    if (line2Error) nextErrors.addressLine2 = line2Error;
    setFieldErrors((prev) => ({ ...prev, ...nextErrors }));
    if (hasFieldErrors(nextErrors)) return;
    await runWithToast(
      showToast,
      () =>
        updateSite({
          brandName: brandName.trim(),
          logoUrl: logoUrl.trim(),
          email: email.trim(),
          phone: phone.trim(),
          addressLine1: addressLine1.trim(),
          addressLine2: addressLine2.trim()
        }).unwrap(),
      "Site details saved."
    );
  }

  if (!mounted) {
    return (
      <div className="admin-auth-shell">
        <div className="admin-settings-page">
          <h1 className="admin-settings-page-title">Settings</h1>
          <LoadingBlock />
        </div>
      </div>
    );
  }

  if (!isAuthenticated()) {
    return (
      <div className="admin-auth-shell">
        <div className="admin-settings-page">
          <h1 className="admin-settings-page-title">Settings</h1>
          <AlertBanner>
            Session expired. Please{" "}
            <a href="/login?from=/settings" className="underline hover:text-[var(--color-primary)]">
              sign in again
            </a>
            .
          </AlertBanner>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-auth-shell">
    <div className="admin-settings-page">
      <h1 className="admin-settings-page-title">Settings</h1>
      <p className="admin-settings-page-lead">
        Update your admin profile and site footer details shown on the public website.
      </p>

      {isError ? (
        <AlertBanner className="mb-6">
          {formatApiError(error)}
          <button
            type="button"
            className="ml-3 underline hover:text-[var(--color-primary)]"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </AlertBanner>
      ) : null}

      {listPending ? (
        <LoadingBlock />
      ) : (
        <>
          <AdminForm className="admin-settings-panel" onSubmit={onProfileSubmit}>
            <SettingsProfileHero
              name={name}
              avatarUrl={avatarUrl}
              onAvatarChange={setAvatarUrl}
            />

            <div className="admin-settings-body">
              <p className="admin-settings-section-label">Admin profile</p>

              <div className="admin-settings-grid-2">
                <FormField label="Display name" required error={fieldErrors.name}>
                  <TextInput
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: "" }));
                    }}
                  />
                </FormField>
                <FormField label="Email">
                  <TextInput
                    readOnly
                    className="admin-settings-readonly"
                    value={profileEmail}
                    aria-readonly
                  />
                </FormField>
                <FormField
                  label="Profile photo URL"
                  hint="Optional — use Update photo on the banner or paste a URL."
                  className="admin-settings-field-full"
                >
                  <TextInput
                    value={avatarUrl}
                    placeholder="https://…"
                    onChange={(e) => setAvatarUrl(e.target.value)}
                  />
                </FormField>
              </div>

              <button
                type="submit"
                className="admin-btn-primary mt-6 w-full sm:w-auto"
                disabled={savingProfile}
              >
                {savingProfile ? "Saving…" : "Save profile"}
              </button>
            </div>
          </AdminForm>

          <AdminForm className="admin-settings-panel" onSubmit={onSiteSubmit}>
            <div className="admin-settings-body">
              <p className="admin-settings-section-label">Footer &amp; site details</p>
              <p className="admin-settings-section-hint">
                Logo, brand name, email, phone, and address appear in the marketing site footer.
              </p>

              <div className="admin-settings-form-stack">
                <div className="admin-settings-grid-2">
                  <FormField label="Brand name" required error={fieldErrors.brandName}>
                    <TextInput
                      value={brandName}
                      onChange={(e) => {
                        setBrandName(e.target.value);
                        if (fieldErrors.brandName) setFieldErrors((p) => ({ ...p, brandName: "" }));
                      }}
                      placeholder="Autodhun"
                    />
                  </FormField>
                  <FormField label="Email" required error={fieldErrors.email}>
                    <TextInput
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
                      }}
                    />
                  </FormField>
                  <FormField label="Phone" required error={fieldErrors.phone}>
                    <TextInput
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: "" }));
                      }}
                    />
                  </FormField>
                </div>

                <FormField label="Address line 1" required error={fieldErrors.addressLine1}>
                  <TextInput
                    value={addressLine1}
                    onChange={(e) => {
                      setAddressLine1(e.target.value);
                      if (fieldErrors.addressLine1) setFieldErrors((p) => ({ ...p, addressLine1: "" }));
                    }}
                  />
                </FormField>
                <FormField label="Address line 2" required error={fieldErrors.addressLine2}>
                  <TextInput
                    value={addressLine2}
                    onChange={(e) => {
                      setAddressLine2(e.target.value);
                      if (fieldErrors.addressLine2) setFieldErrors((p) => ({ ...p, addressLine2: "" }));
                    }}
                  />
                </FormField>

                <FooterLogoField value={logoUrl} onChange={setLogoUrl} />
              </div>

              <button
                type="submit"
                className="admin-btn-primary mt-6 w-full sm:w-auto"
                disabled={savingSite}
              >
                {savingSite ? "Saving…" : "Save site details"}
              </button>
            </div>
          </AdminForm>
        </>
      )}
    </div>
    </div>
  );
}
