import { useTranslations } from "next-intl";

export function Hero() {
  const t = useTranslations("WorksPage");

  return (
    <section className="bg-(--site-navy) py-20 text-white sm:py-28" data-reveal-hero>
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <p className="fd text-xs font-semibold tracking-[0.3em] text-(--site-yellow) uppercase">
          {t("eyebrow")}
        </p>
        <h1
          className="fd mt-4 max-w-3xl text-4xl leading-[1.05] font-black text-(--site-yellow) uppercase sm:text-6xl"
          style={{ fontFamily: "var(--font-site-display)", transitionDelay: "100ms" }}
        >
          {t("headline")}
        </h1>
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
