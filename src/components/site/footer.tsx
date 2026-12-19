import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";

/**
 * Rodapé público — porte fiel do `GrillzFooter`/`GG_FOOTER` do protótipo
 * (`site/index.html`): fundo cinza-chumbo escuro (não navy) com duas
 * colunas de links (Studio + Academy) além de Support, e uma barra
 * inferior com copyright + ícones de redes sociais. O protótipo também
 * tem um link "Made by Triad Design" (crédito da agência que fez o
 * protótipo) — a pedido da Thais, mantido aqui junto com o crédito do
 * time de Produto da Grillz Geeks.
 */

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M19.27 5.33A18.27 18.27 0 0 0 14.86 4a.07.07 0 0 0-.08.04c-.2.36-.42.82-.57 1.19a16.9 16.9 0 0 0-5.42 0c-.15-.38-.38-.83-.58-1.19A.07.07 0 0 0 8.13 4a18.2 18.2 0 0 0-4.41 1.33.07.07 0 0 0-.03.03C.97 9.2.32 12.96.64 16.67a.08.08 0 0 0 .03.05 18.4 18.4 0 0 0 5.52 2.75.07.07 0 0 0 .08-.03c.43-.57.8-1.17 1.12-1.8a.07.07 0 0 0-.04-.1 12.1 12.1 0 0 1-1.73-.81.07.07 0 0 1 0-.12c.12-.08.23-.17.34-.26a.07.07 0 0 1 .07 0 13.1 13.1 0 0 0 11.1 0 .07.07 0 0 1 .08.01c.11.09.22.18.34.26a.07.07 0 0 1 0 .12c-.55.31-1.13.58-1.73.81a.07.07 0 0 0-.04.1c.33.63.7 1.23 1.12 1.8a.07.07 0 0 0 .08.03 18.35 18.35 0 0 0 5.54-2.75.07.07 0 0 0 .03-.05c.38-4.3-.63-8.03-2.66-11.3a.06.06 0 0 0-.03-.04ZM8.68 14.4c-.98 0-1.79-.9-1.79-2s.8-2 1.79-2c1 0 1.8.91 1.79 2 0 1.1-.79 2-1.79 2Zm6.65 0c-.98 0-1.79-.9-1.79-2s.79-2 1.79-2c1 0 1.8.91 1.79 2 0 1.1-.78 2-1.79 2Z" />
    </svg>
  );
}

export function SiteFooter() {
  const t = useTranslations("Common.footer");

  return (
    <footer
      className="site-footer text-(--site-footer-ink)"
      style={{
        backgroundColor: "var(--site-footer-bg)",
        borderTop: "1px solid var(--site-footer-line)",
      }}
    >
      <div className="site-footer-transition" aria-hidden="true" />
      <div className="site-footer-sticker" aria-hidden="true">
        <Image src="/brand/site/dudinha-sticker.svg" alt="" width={190} height={202} />
        <span>Stay iced! ↗</span>
      </div>
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-16 lg:grid-cols-[1.3fr_1fr_0.9fr_1fr] lg:px-10">
        <div className="space-y-4">
          <Link
            href="/"
            className="font-(family-name:--font-site-display) text-2xl leading-[0.95] font-black uppercase"
          >
            Grillz
            <br />
            Geeks®
          </Link>
          <p className="max-w-xs text-sm text-(--site-footer-muted)">{t("tagline")}</p>
        </div>

        <nav className="space-y-3 text-sm" aria-label={t("studioHeading")}>
          <p className="font-semibold tracking-wide text-(--site-footer-muted) uppercase">
            {t("studioHeading")}
          </p>
          <Link href="/custom-grillz" className="block hover:underline">
            {t("orderGrillz")}
          </Link>
          <Link href="/works" className="block hover:underline">
            {t("works")}
          </Link>
          <Link href="/about" className="block hover:underline">
            {t("about")}
          </Link>
        </nav>

        <nav className="space-y-3 text-sm" aria-label={t("academyHeading")}>
          <p className="font-semibold tracking-wide text-(--site-footer-muted) uppercase">
            {t("academyHeading")}
          </p>
          <Link href="/academy/courses/ultimate-cad-grillz" className="block hover:underline">
            {t("academyCourse")}
          </Link>
          <a
            href="https://grillzgeeks.podia.com"
            target="_blank"
            rel="noreferrer"
            className="block hover:underline"
          >
            {t("academyCommunity")}
          </a>
          <Link href="/academy/enroll" className="block hover:underline">
            {t("academyEnroll")}
          </Link>
        </nav>

        <div className="space-y-3 text-sm">
          <p className="font-semibold tracking-wide text-(--site-footer-muted) uppercase">
            {t("supportHeading")}
          </p>
          <Link href="/contact" className="block hover:underline">
            {t("contact")}
          </Link>
          <Link href="/faq" className="block hover:underline">
            {t("partnershipFaq")}
          </Link>
          <div className="pt-2">
            <p className="text-(--site-footer-muted)">{t("businessLabel")}</p>
            <a href="mailto:contact@grillzgeeks.com" className="hover:underline">
              contact@grillzgeeks.com
            </a>
          </div>
          <div className="pt-2">
            <p className="text-(--site-footer-muted)">{t("courseSupportLabel")}</p>
            <a href="mailto:contact@grillzgeeks.com" className="hover:underline">
              contact@grillzgeeks.com
            </a>
          </div>
        </div>
      </div>

      <div className="site-footer-mega" aria-hidden="true">
        <span>GRILLZ GEEKS</span>
        <small>FIG. 01 — WORDMARK</small>
      </div>

      <div style={{ borderTop: "1px solid var(--site-footer-line)" }}>
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-6 py-6 text-xs text-(--site-footer-muted) sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            <p>{t("copyright", { year: new Date().getFullYear() })}</p>
            <p className="flex items-center gap-1">
              <span>{t("madeBy")}</span>
              <a
                href="https://www.triadesign.com.br"
                target="_blank"
                rel="noreferrer"
                className="hover:underline hover:text-(--site-footer-ink)"
              >
                Triad Design
              </a>
              <span>&</span>
              <span>Produto</span>
            </p>
          </div>
          <div className="flex gap-3">
            <a
              href="https://www.instagram.com/grillzgeeks/"
              target="_blank"
              rel="noreferrer"
              aria-label={t("instagramLabel")}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-(--site-footer-line) hover:text-(--site-footer-ink)"
            >
              <InstagramIcon />
            </a>
            <a
              href="https://grillzgeeks.podia.com"
              target="_blank"
              rel="noreferrer"
              aria-label={t("discordLabel")}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-(--site-footer-line) hover:text-(--site-footer-ink)"
            >
              <DiscordIcon />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
