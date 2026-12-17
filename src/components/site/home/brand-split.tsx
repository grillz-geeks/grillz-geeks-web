import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

export function BrandSplit() {
  const t = useTranslations("HomePage.brandSplit");

  return (
    <section className="bg-(--site-mist) py-20 text-(--site-navy)">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2 className="fd max-w-xl text-3xl font-bold sm:text-4xl">{t("heading")}</h2>
        <p className="fd mt-4 max-w-2xl text-(--site-text-secondary)" style={{ transitionDelay: "80ms" }}>
          {t("subheading")}
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <article
            className="fd flex flex-col justify-between rounded-3xl border border-(--site-border) bg-white p-8"
            style={{ transitionDelay: "120ms" }}
          >
            <div>
              <p className="text-sm text-(--site-text-secondary)">{t("wholesale.eyebrow")}</p>
              <h3 className="mt-2 text-2xl font-bold">{t("wholesale.title")}</h3>
              <p className="mt-3 text-sm text-(--site-text-secondary)">
                {t("wholesale.description")}
              </p>
            </div>
            <Link
              href="/contact"
              className="mt-8 inline-flex w-fit items-center justify-center rounded-full bg-(--site-navy) px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
            >
              {t("wholesale.cta")}
            </Link>
          </article>

          <article
            className="fd flex flex-col justify-between rounded-3xl border border-(--site-border) bg-white p-8"
            style={{ transitionDelay: "200ms" }}
          >
            <div>
              <p className="text-sm text-(--site-text-secondary)">{t("single.eyebrow")}</p>
              <h3 className="mt-2 text-2xl font-bold">{t("single.title")}</h3>
              <p className="mt-3 text-sm text-(--site-text-secondary)">{t("single.description")}</p>
            </div>
            <Link
              href="/custom-grillz"
              className="mt-8 inline-flex w-fit items-center justify-center rounded-full border border-(--site-navy) px-6 py-3 text-sm font-semibold text-(--site-navy) hover:bg-(--site-navy) hover:text-white"
            >
              {t("single.cta")}
            </Link>
          </article>
        </div>

        <div className="clip mt-10 overflow-hidden rounded-3xl border border-(--site-border) bg-white">
          <Image
            src="/brand/site/cards-grillz.jpg"
            alt={t("cardsImageAlt")}
            width={1400}
            height={800}
            className="w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
