import { useTranslations } from "next-intl";
import Image from "next/image";
import { HeroStats } from "@/components/site/home/hero-stats";
import { SiteCta } from "@/components/site/site-cta";

const STATS = [
  { value: 100, key: "brands" },
  { value: 20, key: "countries" },
  { value: 500, key: "styles" },
] as const;

export function Hero() {
  const t = useTranslations("HomePage.hero");

  return (
    <section
      className="relative overflow-hidden bg-(--site-blueprint) text-white"
      data-reveal-hero
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 pt-16 pb-20 lg:grid-cols-[1fr_auto] lg:px-10 lg:pt-24">
        <div>
          <h1
            className="fd text-7xl leading-[0.95] font-black text-(--site-yellow) uppercase sm:text-8xl lg:text-9xl"
            style={{ fontFamily: "var(--font-site-display)" }}
          >
            {t("line1")}
            <br />
            {t("line2")}
            <br />
            {t("line3")}
          </h1>

          <div className="fd mt-10 flex flex-wrap items-center gap-4" style={{ transitionDelay: "150ms" }}>
            <SiteCta href="/custom-grillz" icon>
              {t("ctaPrimary")}
            </SiteCta>
            <SiteCta href="/works" variant="outline-light">
              {t("ctaSecondary")}
            </SiteCta>
          </div>
        </div>

        <div
          className="clip relative mx-auto w-full max-w-[560px] lg:mx-0"
          style={{ transitionDelay: "100ms" }}
        >
          <Image
            src="/brand/site/hero-grillz.png"
            alt={t("heroImageAlt")}
            width={2017}
            height={780}
            className="w-full drop-shadow-[0_0_60px_rgba(239,185,65,0.35)]"
            priority
          />
        </div>
      </div>

      <HeroStats stats={STATS.map((stat) => ({ value: stat.value, label: t(`stats.${stat.key}`) }))} />
    </section>
  );
}
