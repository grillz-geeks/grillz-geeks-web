import { useTranslations } from "next-intl";
import Image from "next/image";
import { ContinuumBackground } from "@/components/site/home/continuum-background";
import { SiteCta } from "@/components/site/site-cta";

export function Hero() {
  const t = useTranslations("AcademyPage.hero");

  return (
    <section className="academy-hero-dec16 relative isolate min-h-[680px] overflow-hidden bg-(--site-blueprint) text-white" data-reveal-hero>
      <ContinuumBackground />
      <div className="hero-bg-grain" aria-hidden="true" />
      <div className="academy-hero-name academy-hero-name-first" aria-hidden="true">EDUARDO</div>
      <div className="academy-hero-name academy-hero-name-last" aria-hidden="true">CORRÊA<span>.</span></div>
      <Image
        src="/brand/site/academy-eduardo.webp"
        alt=""
        width={1155}
        height={1500}
        priority
        className="academy-hero-person"
      />
      <div className="academy-hero-bottom">
        <div>
          <h1 className="fd max-w-[420px] font-black leading-[1.05]" style={{ fontFamily: "var(--font-site-display)" }}>
            {t("headline")}
          </h1>
          <SiteCta href="/academy/courses" icon className="fd mt-7" style={{ transitionDelay: "160ms" }}>
            {t("cta")}
          </SiteCta>
        </div>
        <p className="fd academy-hero-description" style={{ transitionDelay: "240ms" }}>{t("description")}</p>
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
            <Image src="/brand/site/academy/course-desktop.png" alt="" width={600} height={430} className="academy-course-device" />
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
            <Image src="/brand/site/academy/course-ipad.png" alt="" width={600} height={430} className="academy-course-device" />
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
    <section className="academy-outcomes py-20">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2 className="fd text-3xl font-bold text-white sm:text-4xl">{t("heading")}</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {OUTCOME_KEYS.map((key, i) => (
            <div
              key={key}
              className="fd rounded-2xl border border-white/20 bg-white/5 p-6"
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              <p className="text-xs tracking-[0.2em] text-(--site-yellow)">
                0{i + 1}
              </p>
              <p className="mt-3 font-bold text-white">{t(`items.${key}.title`)}</p>
              <p className="mt-1 text-sm text-white/75">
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
              <Image src={`/brand/site/academy/highlight-${["tutorials", "workflow", "knowledge", "access"][i]}.png`} alt="" width={320} height={220} className="academy-feature-image" />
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

const STUDENT_WORK = [
  { key: "classic", image: "/brand/site/academy/student-render.jpg" },
  { key: "concept", image: "/brand/site/academy/student-model.png" },
  { key: "fangs", image: null },
  { key: "diamond", image: "/brand/site/academy/student-gems.jpg" },
  { key: "next", image: null },
] as const;

export function StudentWorkSection() {
  const t = useTranslations("AcademyPage.studentWork");
  return (
    <section className="academy-student-work py-20 text-white">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2 className="fd mb-10 text-4xl font-black sm:text-6xl" style={{ fontFamily: "var(--font-site-display)" }}>{t("heading")}</h2>
        <div className="academy-student-track">
          {STUDENT_WORK.map(({ key, image }) => (
            <article key={key} className="academy-student-card">
              <div className="academy-student-media">
                {image ? <Image src={image} alt="" width={520} height={440} /> : <span>{t(key === "next" ? "yourWork" : "placeholder")}</span>}
              </div>
              <div className="academy-student-caption"><h3>{t(`items.${key}`)}</h3><span>{key === "next" ? t("byYou") : t("byStudent")}</span></div>
            </article>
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
    <section className="bg-white py-20">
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
    <section className="bg-(--site-navy) py-24 text-center text-white">
      <div className="mx-auto max-w-2xl px-6">
        <h2 className="fd text-3xl font-bold text-white sm:text-4xl">{t("heading")}</h2>
        <p className="fd mt-3 text-white/75" style={{ transitionDelay: "80ms" }}>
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
          {t("title")}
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

const ENROLL_CHECKOUT_URL = "https://grillzgeeks.podia.com/ultimate-cad-grillz-course/add-to-cart";

/**
 * Página do curso Ultimate CAD — única página do site público em modo
 * escuro (ver .course-detail em site.css: porte literal do "courseCSS"
 * do protótipo, que usa os tokens --gg-site-color-rgb-* do modo admin
 * mesmo dentro do site público). Conteúdo extraído de courseMarkup/
 * GG_COURSES em site/index.html — ver AcademyCourseUltimateCadPage em
 * messages/en.json e pt.json.
 */
export function CourseDetailHero() {
  const t = useTranslations("AcademyCourseUltimateCadPage");

  return (
    <section className="course-detail cd-pad cd-hero" data-reveal-hero>
      <div className="mx-auto max-w-[1100px]">
        <SiteCta href="/academy/courses" variant="outline" className="fd cd-back mb-8 inline-flex w-fit">
          ← {t("backCta")}
        </SiteCta>
        <h1 className="fd" style={{ transitionDelay: "80ms" }}>
          {t("headline1")}
          <br />
          {t("headline2")}
          <br />
          <em>{t("headline3")}</em>
        </h1>
        <p className="fd cd-sub" style={{ transitionDelay: "140ms" }}>
          {t("description")}
        </p>
        <div className="fd cd-actions" style={{ transitionDelay: "200ms" }}>
          <a className="cd-cta" data-checkout href={ENROLL_CHECKOUT_URL} target="_blank" rel="noopener">
            {t("ctaEnroll")}
            <i>↗</i>
          </a>
          <a className="cd-cta cd-ghost" href="#plan">
            {t("ctaPlan")}
            <i>↓</i>
          </a>
        </div>
        <span className="fd cd-note" style={{ transitionDelay: "240ms" }}>
          {t("checkoutNote")}
        </span>
        <div className="cd-meta">
          <div>
            <span className="cd-lbl">{t("meta.lessons")}</span>
            <b>{t("meta.lessonsValue")}</b>
          </div>
          <div>
            <span className="cd-lbl">{t("meta.levels")}</span>
            <b>{t("meta.levelsValue")}</b>
          </div>
          <div>
            <span className="cd-lbl">{t("meta.software")}</span>
            <b>{t("meta.softwareValue")}</b>
          </div>
          <div>
            <span className="cd-lbl">{t("meta.experience")}</span>
            <b>{t("meta.experienceValue")}</b>
          </div>
          <div>
            <span className="cd-lbl">{t("meta.community")}</span>
            <b>{t("meta.communityValue")}</b>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CourseInstructorSection() {
  const t = useTranslations("AcademyCourseUltimateCadPage.instructor");

  return (
    <section className="course-detail cd-pad cd-sec">
      <div className="mx-auto max-w-[1100px] cd-inst">
        <span className="fd cd-lbl">{t("eyebrow")}</span>
        <blockquote className="fd">&ldquo;{t("quote")}&rdquo;</blockquote>
        <div className="fd cd-who">
          <div>{t("name")}</div>
          <span className="cd-lbl">{t("handle")}</span>
        </div>
        <p className="fd cd-muted max-w-[56ch]">{t("bio")}</p>
      </div>
    </section>
  );
}

const WORKFLOW_KEYS = ["zbrush", "rhino", "render"] as const;

export function CourseWorkflowsSection() {
  const t = useTranslations("AcademyCourseUltimateCadPage.workflows");

  return (
    <section className="course-detail cd-pad cd-sec">
      <div className="mx-auto max-w-[1100px]">
        <span className="fd cd-lbl">{t("eyebrow")}</span>
        <h2 className="fd mt-4 text-3xl font-black sm:text-4xl" style={{ fontFamily: "var(--font-site-display)" }}>
          {t("heading1")}
          <br />
          {t("heading2")}
        </h2>
        <div className="cd-wf mt-14">
          {WORKFLOW_KEYS.map((key, i) => (
            <article key={key} className="fd" style={{ transitionDelay: `${i * 80}ms` }}>
              <span className="cd-lbl">{t(`items.${key}.label`)}</span>
              <h3>{t(`items.${key}.title`)}</h3>
              <p className="cd-kicker">{t(`items.${key}.kicker`)}</p>
              <p className="cd-muted">{t(`items.${key}.body`)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

type Module = { title: string; level: string; lessons: { title: string; tag: string }[] };

export function CoursePlanSection() {
  const t = useTranslations("AcademyCourseUltimateCadPage");
  const tp = useTranslations("AcademyCourseUltimateCadPage.plan");
  const modules = t.raw("modules") as Module[];

  return (
    <section className="course-detail cd-pad cd-sec" id="plan">
      <div className="mx-auto grid max-w-[1100px] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <aside className="cd-plan">
          <span className="fd cd-lbl">{tp("eyebrow")}</span>
          <h2 className="fd">
            {tp("heading1")}
            <br />
            {tp("heading2")}
          </h2>
          <p className="fd cd-muted max-w-[34ch]">{tp("description")}</p>
          <ul className="fd cd-levels">
            {modules.map((m) => (
              <li key={m.title}>
                <span>{m.level}</span>
                <span>{m.title}</span>
              </li>
            ))}
          </ul>
          <a className="fd cd-cta cd-sm mt-2 w-fit" data-checkout href={ENROLL_CHECKOUT_URL} target="_blank" rel="noopener">
            {t("ctaEnroll")}
            <i>↗</i>
          </a>
        </aside>
        <div className="cd-mods">
          {modules.map((m, i) => (
            <details key={m.title} className="fd cd-mod" style={{ transitionDelay: `${i * 40}ms` }} open={i === 0}>
              <summary>
                <span className="cd-mod-title">{m.title}</span>
                <span className="cd-lbl">{m.level}</span>
              </summary>
              <ul className="cd-lessons">
                {m.lessons.map((lesson) => (
                  <li key={lesson.title}>
                    <span>{lesson.title}</span>
                    <span>{lesson.tag}</span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const COURSE_OUTCOME_KEYS = ["designs", "files", "styles", "results"] as const;

export function CourseOutcomesSection() {
  const t = useTranslations("AcademyCourseUltimateCadPage.outcomes");
  const to = useTranslations("AcademyPage.outcomes");

  return (
    <section className="course-detail cd-pad cd-sec">
      <div className="mx-auto max-w-[1100px] cd-outcomes">
        <span className="fd cd-lbl">{t("eyebrow")}</span>
        <h2 className="fd">
          {t("heading1")}
          <br />
          {t("heading2")}
        </h2>
        <ol>
          {COURSE_OUTCOME_KEYS.map((key, i) => (
            <li key={key} className="fd" style={{ transitionDelay: `${i * 70}ms` }}>
              <span className="cd-index">0{i + 1}</span>
              <h4>{to(`items.${key}.title`)}</h4>
              <p>{to(`items.${key}.description`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const COURSE_STORY_KEYS = ["swerv", "jessica", "benji"] as const;

export function CourseStoriesSection() {
  const t = useTranslations("AcademyCourseUltimateCadPage.stories");

  return (
    <section className="course-detail cd-pad cd-sec">
      <div className="mx-auto max-w-[1100px]">
        <span className="fd cd-lbl">{t("eyebrow")}</span>
        <h2 className="fd mt-4 text-3xl font-black sm:text-4xl" style={{ fontFamily: "var(--font-site-display)" }}>
          {t("heading1")}
          <br />
          {t("heading2")}
        </h2>
        <div className="cd-stories mt-14">
          {COURSE_STORY_KEYS.map((key, i) => (
            <article key={key} className="fd cd-story" style={{ transitionDelay: `${i * 80}ms` }}>
              <p>&ldquo;{t(`items.${key}.quote`)}&rdquo;</p>
              <div className="cd-who">
                <span className="cd-avatar" />
                <div>
                  <div>{t(`items.${key}.author`)}</div>
                  <span className="cd-lbl">{t(`items.${key}.location`)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CourseCommunitySection() {
  const t = useTranslations("AcademyCourseUltimateCadPage.community");
  const items = t.raw("items") as string[];

  return (
    <section className="course-detail cd-pad">
      <div className="fd cd-comm mx-auto max-w-[1100px] lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div>
          <span className="cd-lbl" style={{ color: "rgb(10 15 28 / .7)" }}>
            {t("eyebrow")}
          </span>
          <h2 className="mt-4">
            {t("heading1")}
            <br />
            {t("heading2")}
          </h2>
          <p className="mt-4 max-w-[40ch]" style={{ color: "rgb(10 15 28 / .82)" }}>
            {t("description")}
          </p>
        </div>
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CourseFinalCtaSection() {
  const t = useTranslations("AcademyCourseUltimateCadPage.finalCta");

  return (
    <section className="course-detail cd-pad">
      <div className="fd cd-final mx-auto max-w-[1100px]">
        <h2>
          {t("heading1")} <em>{t("heading2")}</em>
        </h2>
        <div className="cd-row">
          <p>{t("description")}</p>
          <a className="cd-cta" data-checkout href={ENROLL_CHECKOUT_URL} target="_blank" rel="noopener">
            {t("cta")}
            <i>↗</i>
          </a>
        </div>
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
          {t("title")}
        </h1>
        <div className="fd mt-8 flex flex-wrap items-center justify-center gap-4" style={{ transitionDelay: "160ms" }}>
          <SiteCta href={ENROLL_CHECKOUT_URL} external size="lg">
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
