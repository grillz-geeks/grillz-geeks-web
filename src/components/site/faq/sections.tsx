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
    <section className="bg-(--site-navy) py-20 text-white sm:py-28">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h1
          className="text-4xl leading-[1.05] font-black text-(--site-yellow) uppercase sm:text-6xl"
          style={{ fontFamily: "var(--font-site-display)" }}
        >
          {t("line1")}
          <br />
          {t("line2")}
        </h1>
        <p className="mt-6 max-w-xl text-(--site-slate)">{t("intro")}</p>
        <Link
          href="/contact"
          className="mt-8 inline-flex w-fit items-center justify-center rounded-full bg-(--site-yellow) px-6 py-3 text-sm font-bold text-(--site-navy) hover:opacity-90"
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
          {QUESTION_KEYS.map((key) => (
            <AccordionItem key={key} value={key} className="border-(--site-border)!">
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
