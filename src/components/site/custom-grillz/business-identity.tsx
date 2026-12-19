"use client";

/**
 * Tela "Let's get to know your business." — porte literal do passo
 * `identity` (`GGBusinessIdentity.render`) do protótipo `site/index.html`
 * ("Custom Grillz" sem login). Captura a identidade usada na solicitação
 * de orçamento. O reconhecimento de "já é parceiro" por domínio de e-mail
 * do protótipo era só uma demonstração visual (não muda preço/navegação
 * de verdade) — deixado de fora aqui.
 */
import { type FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SiteCta } from "@/components/site/site-cta";
import Image from "next/image";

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
    <section className="business-identity-dec16" data-reveal-hero>
      <div className="business-identity-layout mx-auto grid gap-10 px-6 lg:px-10">
        <div className="business-identity-visual fd flex flex-col overflow-hidden rounded-3xl border border-(--site-border) bg-white">
          <div className="relative min-h-[320px] flex-1 bg-[#f3f2ee]">
            <Image src="/brand/site/works/hustler-render.jpg" alt="Render do grillz Hustler" fill priority sizes="(max-width: 640px) 100vw, 45vw" className="object-cover" />
          </div>
          <span
            className="bg-(--site-navy) px-6 py-4 text-xs font-bold tracking-wide text-(--site-yellow) uppercase"
            style={{ fontFamily: "var(--font-site-display)" }}
          >
            {t("visualCaption")}
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="business-identity-form fd flex flex-col gap-6 rounded-3xl bg-white p-8"
          style={{ transitionDelay: "100ms" }}
        >
          <div>
            <h1
              className="text-3xl leading-[1.05] font-black text-(--site-navy) sm:text-4xl"
              style={{ fontFamily: "var(--font-site-display)" }}
            >
              {t("title1")}
              <br />
              {t("title2")}
            </h1>
            <p className="mt-3 text-sm text-(--site-text-secondary)">{t("lead")}</p>
          </div>

          <div className="flex flex-col gap-2 rounded-2xl bg-(--site-mist) p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-(--site-navy)">{t("partnerLabel")}</p>
              <p className="text-xs text-(--site-text-secondary)">{t("partnerNote")}</p>
            </div>
            <SiteCta href="/login" variant="outline" size="sm" className="shrink-0">
              {t("signIn")}
              <span aria-hidden="true">↗</span>
            </SiteCta>
          </div>

          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-2 text-sm font-semibold text-(--site-navy)">
              {t("companyLabel")}
              <input
                required
                autoComplete="organization"
                maxLength={200}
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
                maxLength={200}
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
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border border-(--site-border) bg-white px-4 py-3 text-sm font-normal text-(--site-navy) outline-none focus:border-(--site-navy)"
              />
            </label>
            <p className="text-xs text-(--site-text-secondary)">{t("emailHelp")}</p>
          </div>

          <div className="flex flex-col gap-3 border-t border-(--site-border) pt-6">
            <p className="flex items-center gap-2 text-xs text-(--site-text-secondary)">{t("privacyNote")}</p>
            <SiteCta type="submit" size="lg">
              {t("continueCta")}
            </SiteCta>
            <Link href="/contact" className="w-fit text-sm font-semibold text-(--site-navy) underline underline-offset-4">
              {t("applyCta")}
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}
