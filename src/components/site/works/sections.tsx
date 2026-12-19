import { useTranslations } from "next-intl";

export function Hero() {
  const t = useTranslations("WorksPage");

  return (
    <section className="works-hero-dec16" data-reveal-hero>
      <div>
        <h1
          className="fd"
          style={{ fontFamily: "var(--font-site-display)", transitionDelay: "100ms" }}
        >
          {t("headline")}
        </h1>
        <p className="fd">{t("comingSoon.description")}</p>
      </div>
    </section>
  );
}

export function CasesComingSoon() {
  const t = useTranslations("WorksPage.comingSoon");

  return (
    <section className="bg-(--site-mist) py-20">
      <div className="fd mx-auto flex max-w-[1440px] flex-col items-center gap-3 rounded-3xl border border-dashed border-(--site-border) px-6 py-20 text-center lg:px-10">
        <p className="text-xs tracking-[0.3em] text-(--site-text-secondary) uppercase">
          {t("label")}
        </p>
        <p className="max-w-md text-(--site-text-secondary)">{t("description")}</p>
      </div>
    </section>
  );
}
