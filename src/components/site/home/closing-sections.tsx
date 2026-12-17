import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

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
          <Link
            href="/academy"
            className="mt-2 inline-flex w-fit items-center justify-center gap-2 rounded-full bg-(--site-yellow) px-6 py-3 text-sm font-bold text-(--site-navy) transition-transform duration-300 ease-out hover:scale-[1.03] hover:opacity-90"
          >
            {ta("cta")}
          </Link>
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
        <Link
          href="/custom-grillz"
          className="fd mt-8 inline-flex items-center justify-center rounded-full bg-(--site-navy) px-8 py-4 text-sm font-bold text-white hover:opacity-90"
          style={{ transitionDelay: "160ms" }}
        >
          {t("cta")}
        </Link>
      </div>
    </section>
  );
}
