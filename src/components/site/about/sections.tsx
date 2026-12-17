import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Hero() {
  const t = useTranslations("AboutPage.hero");

  return (
    <section className="bg-(--site-navy) py-20 text-white sm:py-28">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h1
          className="text-5xl leading-[0.95] font-black text-(--site-yellow) uppercase sm:text-7xl lg:text-8xl"
          style={{ fontFamily: "var(--font-site-display)" }}
        >
          {t("line1")}
          <br />
          {t("line2")}
        </h1>
        <p className="mt-8 max-w-xl text-lg text-(--site-slate)">{t("intro")}</p>
      </div>
    </section>
  );
}

const SERVICES = [
  { key: "render", code: "01" },
  { key: "model", code: "02" },
  { key: "gems", code: "03" },
  { key: "concept", code: "04" },
  { key: "studio", code: "05" },
  { key: "culture", code: "06" },
] as const;

export function ServicesGallery() {
  const t = useTranslations("AboutPage.services");

  return (
    <section className="bg-(--site-mist) py-20">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <p className="text-xs font-semibold tracking-[0.3em] text-(--site-text-secondary) uppercase">
          {t("eyebrow")}
        </p>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((item) => (
            <div
              key={item.key}
              className="flex aspect-[4/3] flex-col justify-between rounded-3xl border border-(--site-border) bg-white p-6"
            >
              <div className="flex items-center justify-between text-xs tracking-[0.2em] text-(--site-text-secondary) uppercase">
                <span>{t(`items.${item.key}.category`)}</span>
                <span>{item.code}</span>
              </div>
              <div className="flex flex-1 items-center justify-center">
                <span className="text-[10px] tracking-[0.3em] text-(--site-slate) uppercase">
                  Placeholder
                </span>
              </div>
              <p className="text-xl font-bold text-(--site-navy)">{t(`items.${item.key}.title`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Story() {
  const t = useTranslations("AboutPage.story");

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-[900px] px-6 lg:px-10">
        <h2
          className="text-3xl font-black text-(--site-navy) sm:text-4xl"
          style={{ fontFamily: "var(--font-site-display)" }}
        >
          {t("heading")}
        </h2>
        <p className="mt-6 text-lg text-(--site-text-secondary)">{t("paragraph")}</p>
      </div>
    </section>
  );
}

export function Founder() {
  const t = useTranslations("AboutPage.founder");

  return (
    <section className="bg-(--site-mist) py-20">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 lg:grid-cols-2 lg:px-10">
        <div className="rounded-3xl border border-(--site-border) bg-white p-8">
          <p className="text-xl font-bold text-(--site-navy)">{t("name")}</p>
          <p className="mt-1 text-xs tracking-[0.2em] text-(--site-text-secondary) uppercase">
            {t("role")}
          </p>
          <p className="mt-6 text-(--site-text-secondary)">{t("bio")}</p>
        </div>

        <div className="flex flex-col justify-center rounded-3xl bg-(--site-navy) p-8 text-white">
          <p className="text-3xl leading-tight font-bold text-(--site-yellow-light)">
            &ldquo;{t("quote")}&rdquo;
          </p>
          <p className="mt-6 text-xs tracking-[0.2em] text-(--site-slate) uppercase">
            &mdash; {t("quoteAuthor")}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Cta() {
  const t = useTranslations("AboutPage.cta");

  return (
    <section className="bg-(--site-mist) py-24 text-center text-(--site-navy)">
      <div className="mx-auto max-w-2xl px-6">
        <h2 className="text-3xl font-bold sm:text-4xl">{t("heading")}</h2>
        <p className="mt-3 text-(--site-text-secondary)">{t("subheading")}</p>
        <Link
          href="/custom-grillz"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-(--site-navy) px-8 py-4 text-sm font-bold text-white hover:opacity-90"
        >
          {t("ctaLabel")}
        </Link>
      </div>
    </section>
  );
}
