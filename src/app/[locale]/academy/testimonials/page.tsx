import { getTranslations } from "next-intl/server";
import { FinalCta, TestimonialsPageHero, TestimonialsSection } from "@/components/site/academy/sections";

export async function generateMetadata() {
  const t = await getTranslations("AcademyTestimonialsPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <TestimonialsPageHero />
      <TestimonialsSection />
      <FinalCta />
    </>
  );
}
