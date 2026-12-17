import { useTranslations } from "next-intl";
import { SiteCta } from "@/components/site/site-cta";

export function Hero() {
  const t = useTranslations("AcademyPage.hero");

  return (
    <section className="bg-(--site-navy) py-20 text-white sm:py-28" data-reveal-hero>
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <p className="fd text-xs font-semibold tracking-[0.3em] text-(--site-yellow) uppercase">
          {t("eyebrow")}
        </p>
        <h1
          className="fd mt-4 max-w-2xl text-4xl leading-[1.05] font-black text-(--site-yellow) uppercase sm:text-6xl"
          style={{ fontFamily: "var(--font-site-display)", transitionDelay: "80ms" }}
        >
          {t("headline")}
        </h1>
        <p className="fd mt-6 max-w-xl text-(--site-slate)" style={{ transitionDelay: "160ms" }}>
          {t("description")}
        </p>
        <SiteCta href="/academy/courses" className="fd mt-8" style={{ transitionDelay: "240ms" }}>
          {t("cta")}
        </SiteCta>
      </div>
    </section>
  );
}

export function CoursesSection() {
  const t = useTranslations("AcademyPage.courses");

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2
          className="fd text-3xl font-black text-(--site-navy) sm:text-4xl"
          style={{ fontFamily: "var(--font-site-display)" }}
        >
          {t("heading")}
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="fd flex flex-col gap-4 rounded-3xl border border-(--site-border) bg-(--site-mist) p-8">
            <p className="text-xs tracking-[0.2em] text-(--site-text-secondary) uppercase">
              {t("ultimateCad.platform")}
            </p>
            <h3 className="text-2xl font-bold text-(--site-navy)">{t("ultimateCad.title")}</h3>
            <ul className="flex flex-col gap-1 text-sm text-(--site-text-secondary)">
              <li>{t("ultimateCad.lessons")}</li>
              <li>{t("ultimateCad.modules")}</li>
              <li>{t("ultimateCad.community")}</li>
            </ul>
            <SiteCta href="/academy/courses/ultimate-cad-grillz" variant="secondary" className="mt-4">
              {t("viewCourse")}
            </SiteCta>
          </div>

          <div
            className="fd flex flex-col gap-4 rounded-3xl border border-dashed border-(--site-border) bg-(--site-mist) p-8 opacity-70"
            style={{ transitionDelay: "100ms" }}
          >
            <p className="text-xs tracking-[0.2em] text-(--site-text-secondary) uppercase">
              {t("ipad.platform")}
            </p>
            <h3 className="text-2xl font-bold text-(--site-navy)">{t("ipad.title")}</h3>
            <p className="text-sm font-semibold text-(--site-text-secondary) uppercase">
              {t("ipad.comingSoon")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const OUTCOME_KEYS = ["designs", "files", "styles", "results"] as const;

export function OutcomesSection() {
  const t = useTranslations("AcademyPage.outcomes");

  return (
    <section className="bg-(--site-mist) py-20">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2 className="fd text-3xl font-bold text-(--site-navy) sm:text-4xl">{t("heading")}</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {OUTCOME_KEYS.map((key, i) => (
            <div
              key={key}
              className="fd rounded-2xl border border-(--site-border) bg-white p-6"
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              <p className="text-xs tracking-[0.2em] text-(--site-text-secondary)">
                0{i + 1}
              </p>
              <p className="mt-3 font-bold text-(--site-navy)">{t(`items.${key}.title`)}</p>
              <p className="mt-1 text-sm text-(--site-text-secondary)">
                {t(`items.${key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURE_KEYS = ["learning", "process", "knowledge", "access"] as const;

export function FeaturesSection() {
  const t = useTranslations("AcademyPage.features");

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2
          className="fd text-3xl font-black text-(--site-navy) sm:text-4xl"
          style={{ fontFamily: "var(--font-site-display)" }}
        >
          {t("heading")}
        </h2>
        <p className="fd mt-3 max-w-xl text-(--site-text-secondary)" style={{ transitionDelay: "80ms" }}>
          {t("description")}
        </p>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_KEYS.map((key, i) => (
            <div
              key={key}
              className="fd rounded-2xl bg-(--site-mist) p-6"
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              <p className="text-xs tracking-[0.2em] text-(--site-text-secondary)">0{i + 1}</p>
              <p className="mt-3 font-bold text-(--site-navy)">{t(`items.${key}.title`)}</p>
              <p className="mt-1 text-sm text-(--site-text-secondary)">
                {t(`items.${key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CommunitySection() {
  const t = useTranslations("AcademyPage.community");

  return (
    <section className="bg-(--site-navy) py-20 text-white">
      <div className="mx-auto max-w-[900px] px-6 text-center lg:px-10">
        <h2
          className="fd text-3xl font-black text-(--site-yellow) sm:text-4xl"
          style={{ fontFamily: "var(--font-site-display)" }}
        >
          {t("heading")}
        </h2>
        <p className="fd mt-4 text-(--site-slate)" style={{ transitionDelay: "80ms" }}>
          {t("description")}
        </p>
        <SiteCta
          href="https://grillzgeeks.podia.com"
          external
          className="fd mt-8"
          style={{ transitionDelay: "160ms" }}
        >
          {t("cta")}
        </SiteCta>
      </div>
    </section>
  );
}

const TESTIMONIAL_KEYS = ["swerv", "jessica", "benji"] as const;

export function TestimonialsSection() {
  const t = useTranslations("AcademyPage.testimonials");

  return (
    <section className="bg-(--site-mist) py-20">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2
          className="fd text-3xl font-black text-(--site-navy) sm:text-4xl"
          style={{ fontFamily: "var(--font-site-display)" }}
        >
          {t("heading")}
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {TESTIMONIAL_KEYS.map((key, i) => (
            <div
              key={key}
              className="fd flex flex-col gap-4 rounded-3xl border border-(--site-border) bg-white p-6"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <p className="text-(--site-navy)">&ldquo;{t(`items.${key}.quote`)}&rdquo;</p>
              <div className="mt-auto text-xs tracking-[0.2em] text-(--site-text-secondary) uppercase">
                {t(`items.${key}.author`)} &mdash; {t(`items.${key}.location`)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  const t = useTranslations("AcademyPage.finalCta");

  return (
    <section className="bg-white py-24 text-center text-(--site-navy)">
      <div className="mx-auto max-w-2xl px-6">
        <h2 className="fd text-3xl font-bold sm:text-4xl">{t("heading")}</h2>
        <p className="fd mt-3 text-(--site-text-secondary)" style={{ transitionDelay: "80ms" }}>
          {t("subheading")}
        </p>
        <SiteCta
          href="/academy/courses"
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

/** Hero compacto reusado pelas sub-páginas de Academy (Courses, curso, matrícula, depoimentos). */
function SubpageHero({ namespace }: { namespace: string }) {
  const t = useTranslations(namespace);

  return (
    <section className="bg-(--site-navy) py-16 text-white sm:py-20" data-reveal-hero>
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <p className="fd text-xs font-semibold tracking-[0.3em] text-(--site-yellow) uppercase">
          {t("eyebrow")}
        </p>
        <h1
          className="fd mt-4 max-w-2xl text-3xl leading-[1.05] font-black text-(--site-yellow) uppercase sm:text-5xl"
          style={{ fontFamily: "var(--font-site-display)", transitionDelay: "80ms" }}
        >
          {t("headline")}
        </h1>
      </div>
    </section>
  );
}

export function CoursesPageHero() {
  return <SubpageHero namespace="AcademyCoursesPage" />;
}

export function TestimonialsPageHero() {
  return <SubpageHero namespace="AcademyTestimonialsPage" />;
}

export function CourseDetailHero() {
  const t = useTranslations("AcademyCourseUltimateCadPage");
  const tc = useTranslations("AcademyPage.courses.ultimateCad");

  return (
    <section className="bg-(--site-navy) py-20 text-white sm:py-28" data-reveal-hero>
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <p className="fd text-xs font-semibold tracking-[0.3em] text-(--site-yellow) uppercase">
          {t("eyebrow")}
        </p>
        <h1
          className="fd mt-4 max-w-2xl text-4xl leading-[1.05] font-black text-(--site-yellow) uppercase sm:text-6xl"
          style={{ fontFamily: "var(--font-site-display)", transitionDelay: "80ms" }}
        >
          {tc("title")}
        </h1>
        <p className="fd mt-6 max-w-xl text-(--site-slate)" style={{ transitionDelay: "160ms" }}>
          {t("description")}
        </p>
        <ul
          className="fd mt-8 flex flex-col gap-1 text-sm text-(--site-slate)"
          style={{ transitionDelay: "200ms" }}
        >
          <li>{tc("platform")}</li>
          <li>{tc("lessons")}</li>
          <li>{tc("modules")}</li>
          <li>{tc("community")}</li>
        </ul>
        <div className="fd mt-8 flex flex-wrap gap-4" style={{ transitionDelay: "240ms" }}>
          <SiteCta href="https://grillzgeeks.podia.com" external>
            {t("ctaEnroll")}
          </SiteCta>
          <SiteCta href="/academy/enroll" variant="outline-light">
            {t("ctaDetails")}
          </SiteCta>
        </div>
        <SiteCta href="/academy/courses" variant="outline-light" className="fd mt-10 inline-flex">
          ← {t("backCta")}
        </SiteCta>
      </div>
    </section>
  );
}

export function EnrollSection() {
  const t = useTranslations("AcademyEnrollPage");

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-2xl px-6 text-center lg:px-10">
        <p className="fd text-xs font-semibold tracking-[0.3em] text-(--site-text-secondary) uppercase">
          {t("eyebrow")}
        </p>
        <h1
          className="fd mt-4 text-3xl font-black text-(--site-navy) sm:text-4xl"
          style={{ fontFamily: "var(--font-site-display)", transitionDelay: "80ms" }}
        >
          {t("heading")}
        </h1>
        <p className="fd mt-4 text-(--site-text-secondary)" style={{ transitionDelay: "160ms" }}>
          {t("description")}
        </p>
        <div className="fd mt-8 flex flex-wrap items-center justify-center gap-4" style={{ transitionDelay: "240ms" }}>
          <SiteCta href="https://grillzgeeks.podia.com" external size="lg">
            {t("cta")}
          </SiteCta>
          <SiteCta href="/academy/courses/ultimate-cad-grillz" variant="outline">
            ← {t("backCta")}
          </SiteCta>
        </div>
      </div>
    </section>
  );
}
