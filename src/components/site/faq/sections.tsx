import { useTranslations } from "next-intl";
import { SiteCta } from "@/components/site/site-cta";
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
    <section className="faq-hero-dec16" data-reveal-hero>
      <div className="faq-hero-inner-dec16">
        <p className="services-kicker">[ Services / FAQ ]</p>
        <h1
          className="fd"
        >
          {t("line1")}
          <br />
          {t("line2")}
        </h1>
        <p className="fd" style={{ transitionDelay: "100ms" }}>
          {t("intro")}
        </p>
        <SiteCta href="/contact" className="fd" style={{ transitionDelay: "180ms" }}>
          {t("cta")}
        </SiteCta>
      </div>
    </section>
  );
}

export function QuestionList() {
  const t = useTranslations("ServicesFaqPage.questions");

  return (
    <section className="faq-list-dec16">
      <div className="faq-list-inner-dec16">
        <Accordion>
          {QUESTION_KEYS.map((key, index) => (
            <AccordionItem
              key={key}
              value={key}
              className="fd"
              style={{ transitionDelay: `${(index % 4) * 60}ms` }}
            >
              <AccordionTrigger className="py-6 text-lg font-normal hover:no-underline">
                {t(`${key}.question`)}
              </AccordionTrigger>
              <AccordionContent className="text-base">
                {t(`${key}.answer`)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
