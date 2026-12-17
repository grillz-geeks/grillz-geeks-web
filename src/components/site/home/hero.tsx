import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

const STATS = [
  { number: "100", suffix: "+", key: "brands", code: "01" },
  { number: "20", suffix: "+", key: "countries", code: "02" },
  { number: "500", suffix: "+", key: "styles", code: "03" },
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
            <Link
              href="/custom-grillz"
              className="inline-flex items-center gap-2 rounded-full bg-(--site-yellow) px-6 py-3 text-sm font-bold text-(--site-navy) transition-opacity hover:opacity-90"
            >
              {t("ctaPrimary")}
              <span className="flex size-6 items-center justify-center rounded-full bg-(--site-navy) text-(--site-yellow)">
                <ArrowUpRight className="size-3.5" />
              </span>
            </Link>
            <Link
              href="/works"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:border-white"
            >
              {t("ctaSecondary")}
            </Link>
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

      <div className="border-t border-white/10">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-10">
          {STATS.map((stat, index) => (
            <div
              key={stat.key}
              className="fd flex items-baseline justify-between gap-4 py-6 sm:px-6"
              style={{ transitionDelay: `${200 + index * 80}ms` }}
            >
              <span className="text-xs tracking-[0.2em] text-(--site-slate)">{stat.code}</span>
              <span className="flex-1 text-center text-4xl font-black text-(--site-yellow) sm:text-5xl">
                {stat.number}
                <span className="text-2xl align-top">{stat.suffix}</span>
              </span>
              <span className="text-xs tracking-[0.2em] text-(--site-slate) uppercase">
                {t(`stats.${stat.key}`)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
