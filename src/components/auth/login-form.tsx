"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { signIn } from "@/lib/auth/actions";
import { FormField } from "./form-field";
import { SubmitButton } from "./submit-button";

export function LoginForm() {
  const t = useTranslations("Auth");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const result = await signIn(formData);

    setLoading(false);

    if (result?.error) {
      setError(result.error || t("genericError"));
    }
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
          autoComplete="current-password"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <SubmitButton disabled={loading}>
          {loading ? t("Login.submitting") : t("Login.submit")}
        </SubmitButton>
      </form>
      <div className="flex items-center justify-between text-sm text-(--site-text-secondary)">
        <Link href="/forgot-password" className="hover:text-(--site-navy) hover:underline">
          {t("Login.forgotPassword")}
        </Link>
        <span>
          {t("Login.noAccount")}{" "}
          <Link href="/register" className="font-semibold text-(--site-navy) hover:underline">
            {t("Login.createAccount")}
          </Link>
        </span>
      </div>
    </div>
  );
}
