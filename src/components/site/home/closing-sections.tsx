import { useTranslations } from "next-intl";
import { SiteCta } from "@/components/site/site-cta";

export function BackstageAndAcademy() {
  const t = useTranslations("HomePage.backstage");
  const ta = useTranslations("HomePage.academyTeaser");

  return (
    <section className="bg-(--site-navy) py-20 text-white">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-6 lg:grid-cols-2 lg:px-10">
        <div className="clip flex aspect-video items-center justify-center rounded-3xl border border-white/10 bg-black/30">
          <p className="text-xs tracking-[0.3em] text-(--site-slate) uppercase">
            {t("label")}
            <br />
            <span className="text-(--site-yellow-light)">{t("caption")}</span>
          </p>
        </div>

        <div className="fd flex flex-col justify-center gap-4" style={{ transitionDelay: "100ms" }}>
          <p className="text-xs font-semibold tracking-[0.3em] text-(--site-yellow) uppercase">
            {ta("eyebrow")}
          </p>
          <h2 className="text-3xl font-bold sm:text-4xl">
            {ta("line1")}
            <br />
            {ta("line2")}
          </h2>
          <p className="max-w-md text-(--site-slate)">{ta("description")}</p>
          <SiteCta href="/academy" icon className="mt-2">
            {ta("cta")}
          </SiteCta>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  const t = useTranslations("HomePage.finalCta");

  return (
    <section className="bg-(--site-mist) py-24 text-center text-(--site-navy)">
      <div className="mx-auto max-w-2xl px-6">
        <h2 className="fd text-3xl font-bold sm:text-4xl">{t("heading")}</h2>
        <p className="fd mt-3 text-(--site-text-secondary)" style={{ transitionDelay: "80ms" }}>
          {t("subheading")}
        </p>
        <SiteCta
          href="/custom-grillz"
          variant="secondary"
          size="lg"
          className="fd mt-8"
          style={{ transitionDelay: "160ms" }}
        >
          {t("cta")}
        </SiteCta>
      </div>
    </section>
  );
}
