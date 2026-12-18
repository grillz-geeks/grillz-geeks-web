"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { signUp } from "@/lib/auth/actions";
import { FormField } from "./form-field";
import { SubmitButton } from "./submit-button";

export function RegisterForm() {
  const t = useTranslations("Auth");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const result = await signUp(formData);

    setLoading(false);

    if (result?.error === "passwordMismatch") {
      setError(t("Register.passwordMismatch"));
      return;
    }

    if (result?.error === "passwordTooShort") {
      setError(t("Register.passwordTooShort"));
      return;
    }

    if (result?.error) {
      setError(result.error || t("genericError"));
      return;
    }

    setSuccess(true);
  }

  if (success) {
    return (
      <div className="rounded-2xl border border-(--site-border) bg-(--site-mist) p-4 text-sm">
        <p className="font-medium text-(--site-navy)">{t("Register.successTitle")}</p>
        <p className="mt-1 text-(--site-text-secondary)">{t("Register.successBody")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField id="email" type="email" label={t("emailLabel")} required autoComplete="email" />
        <FormField
          id="password"
          type="password"
          label={t("passwordLabel")}
          required
          minLength={8}
          autoComplete="new-password"
        />
        <FormField
          id="confirmPassword"
          type="password"
          label={t("confirmPasswordLabel")}
          required
          minLength={8}
          autoComplete="new-password"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <SubmitButton disabled={loading}>
          {loading ? t("Register.submitting") : t("Register.submit")}
        </SubmitButton>
      </form>
      <p className="text-sm text-(--site-text-secondary)">
        {t("Register.haveAccount")}{" "}
        <Link href="/login" className="font-semibold text-(--site-navy) hover:underline">
          {t("Register.signIn")}
        </Link>
      </p>
    </div>
  );
}
