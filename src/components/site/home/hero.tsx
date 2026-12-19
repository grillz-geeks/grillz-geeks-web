import { useTranslations } from "next-intl";
import Image from "next/image";
import { HeroAsciiLight } from "@/components/site/home/hero-ascii-light";
import { ContinuumBackground } from "@/components/site/home/continuum-background";
import { HeroStats } from "@/components/site/home/hero-stats";
import { SiteCta } from "@/components/site/site-cta";

const STATS = [
  { index: "01", category: "BRANDS", value: 100, key: "brands", fill: 72 },
  { index: "02", category: "REACH", value: 20, key: "countries", fill: 45 },
  { index: "03", category: "LIBRARY", value: 500, key: "styles", fill: 90 },
] as const;

export function Hero() {
  const t = useTranslations("HomePage.hero");

  return (
    <section
      className="home-hero relative overflow-hidden bg-(--site-blueprint) text-white"
      data-reveal-hero
    >
      <ContinuumBackground />
      <div className="hero-bg-grain" aria-hidden="true" />

      <div className="home-hero-content relative z-[1] mx-auto grid max-w-[1440px] items-center gap-10 px-6 pt-16 pb-20 md:pb-[240px] lg:grid-cols-[1fr_auto] lg:px-10 lg:pt-24">
        <div>
          <h1
            className="home-hero-title fd text-7xl leading-[0.95] font-black text-(--site-yellow) uppercase sm:text-8xl lg:text-9xl"
            style={{ fontFamily: "var(--font-site-display)" }}
          >
            {t("line1")}
            <br />
            {t("line2")}
            <br />
            {t("line3")}
          </h1>

          <div className="fd mt-10 flex flex-wrap items-center gap-4" style={{ transitionDelay: "150ms" }}>
            <SiteCta href="/custom-grillz" variant="inverse" icon>
              {t("ctaPrimary")}
            </SiteCta>
            <SiteCta href="/works" variant="outline-light">
              {t("ctaSecondary")}
            </SiteCta>
          </div>
        </div>

        <div
          className="hero-grillz relative mx-auto w-full max-w-[560px] lg:mx-0"
        >
          <HeroAsciiLight />
          <div className="clip relative" style={{ transitionDelay: "100ms" }}>
            <Image
              src="/brand/site/hero-grillz.png"
              alt={t("heroImageAlt")}
              width={2017}
              height={780}
              className="relative z-[1] w-full drop-shadow-[0_0_60px_rgba(239,185,65,0.35)]"
              priority
            />
          </div>
        </div>
      </div>

      <HeroStats
        stats={STATS.map((stat) => ({
          index: stat.index,
          category: stat.category,
          value: stat.value,
          fill: stat.fill,
          label: t(`stats.${stat.key}`),
        }))}
      />
    </section>
  );
}
