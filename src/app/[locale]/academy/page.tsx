import { getTranslations } from "next-intl/server";
import { AcademyLoader } from "@/components/site/academy/academy-loader";
import {
  CommunitySection,
  CoursesSection,
  FeaturesSection,
  FinalCta,
  Hero,
  OutcomesSection,
  TestimonialsSection,
} from "@/components/site/academy/sections";

export async function generateMetadata() {
  const t = await getTranslations("AcademyPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <AcademyLoader />
      <Hero />
      <CoursesSection />
      <OutcomesSection />
      <FeaturesSection />
      <CommunitySection />
      <TestimonialsSection />
      <FinalCta />
    </>
  );
}
