import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const QUESTION_KEYS = [
  "minVolume",
  "styles",
  "timeline",
  "revisions",
  "deliverables",
  "tracking",
  "pricing",
  "start",
] as const;

export function Hero() {
  const t = useTranslations("ServicesFaqPage.hero");

  return (
    <section className="bg-(--site-navy) py-20 text-white sm:py-28" data-reveal-hero>
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h1
          className="fd text-4xl leading-[1.05] font-black text-(--site-yellow) uppercase sm:text-6xl"
          style={{ fontFamily: "var(--font-site-display)" }}
        >
          {t("line1")}
          <br />
          {t("line2")}
        </h1>
        <p className="fd mt-6 max-w-xl text-(--site-slate)" style={{ transitionDelay: "100ms" }}>
          {t("intro")}
        </p>
        <Link
          href="/contact"
          className="fd mt-8 inline-flex w-fit items-center justify-center rounded-full bg-(--site-yellow) px-6 py-3 text-sm font-bold text-(--site-navy) hover:opacity-90"
          style={{ transitionDelay: "180ms" }}
        >
          {t("cta")}
        </Link>
      </div>
    </section>
  );
}

export function QuestionList() {
  const t = useTranslations("ServicesFaqPage.questions");

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-[860px] px-6 lg:px-10">
        <Accordion>
          {QUESTION_KEYS.map((key, index) => (
            <AccordionItem
              key={key}
              value={key}
              className="fd border-(--site-border)!"
              style={{ transitionDelay: `${(index % 4) * 60}ms` }}
            >
              <AccordionTrigger className="py-6 text-lg font-bold text-(--site-navy) hover:no-underline">
                {t(`${key}.question`)}
              </AccordionTrigger>
              <AccordionContent className="text-base text-(--site-text-secondary)">
                {t(`${key}.answer`)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
