"use client";

/**
 * Tela "Let's get to know your business." — porte literal do passo
 * `identity` (`GGBusinessIdentity.render`) do protótipo `site/index.html`
 * ("Custom Grillz" sem login). Só captura nome/e-mail pra personalizar a
 * mensagem final; não salva nada de verdade (mesma regra do resto da
 * plataforma). O reconhecimento de "já é parceiro" por domínio de e-mail
 * do protótipo era só uma demonstração visual (não muda preço/navegação
 * de verdade) — deixado de fora aqui.
 */
import { type FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export type BusinessIdentity = { companyName: string; contactName: string; email: string };

export function BusinessIdentityScreen({ onContinue }: { onContinue: (identity: BusinessIdentity) => void }) {
  const t = useTranslations("CustomGrillzPage.identity");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onContinue({ companyName, contactName, email });
  }

  return (
    <section className="bg-(--site-mist) py-16 sm:py-24" data-reveal-hero>
      <div className="mx-auto grid max-w-[980px] gap-10 px-6 sm:grid-cols-[1fr_1.3fr] lg:px-10">
        <div className="fd flex flex-col justify-between rounded-3xl bg-(--site-navy) p-8 text-white">
          <span
            className="text-2xl font-black text-(--site-yellow) uppercase"
            style={{ fontFamily: "var(--font-site-display)" }}
          >
            {t("visualCaption")}
          </span>
          <div className="mt-10 flex flex-col gap-2 rounded-2xl border border-white/15 p-5">
            <p className="text-sm text-(--site-slate)">{t("partnerLabel")}</p>
            <p className="text-xs text-(--site-slate)">{t("partnerNote")}</p>
            <Link
              href="/login"
              className="mt-2 inline-flex w-fit items-center gap-1 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              {t("signIn")}
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="fd flex flex-col gap-6 rounded-3xl bg-white p-8"
          style={{ transitionDelay: "100ms" }}
        >
          <div>
            <h1
              className="text-3xl leading-[1.05] font-black text-(--site-navy) uppercase sm:text-4xl"
              style={{ fontFamily: "var(--font-site-display)" }}
            >
              {t("title1")}
              <br />
              {t("title2")}
            </h1>
            <p className="mt-3 text-sm text-(--site-text-secondary)">{t("lead")}</p>
          </div>

          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm font-semibold text-(--site-navy)">
              {t("companyLabel")}
              <input
                required
                autoComplete="organization"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="rounded-xl border border-(--site-border) bg-white px-4 py-3 text-sm font-normal text-(--site-navy) outline-none focus:border-(--site-navy)"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold text-(--site-navy)">
              {t("contactLabel")}
              <input
                required
                autoComplete="name"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="rounded-xl border border-(--site-border) bg-white px-4 py-3 text-sm font-normal text-(--site-navy) outline-none focus:border-(--site-navy)"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold text-(--site-navy)">
              {t("emailLabel")}
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border border-(--site-border) bg-white px-4 py-3 text-sm font-normal text-(--site-navy) outline-none focus:border-(--site-navy)"
              />
            </label>
            <p className="text-xs text-(--site-text-secondary)">{t("emailHelp")}</p>
          </div>

          <div className="flex flex-col gap-3 border-t border-(--site-border) pt-6">
            <p className="flex items-center gap-2 text-xs text-(--site-text-secondary)">{t("privacyNote")}</p>
            <button
              type="submit"
              className="inline-flex w-fit items-center justify-center rounded-full bg-(--site-yellow) px-8 py-4 text-sm font-bold text-(--site-navy) hover:opacity-90"
            >
              {t("continueCta")}
            </button>
            <Link href="/contact" className="w-fit text-sm font-semibold text-(--site-navy) underline underline-offset-4">
              {t("applyCta")}
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}
