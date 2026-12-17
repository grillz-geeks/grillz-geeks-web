import { getTranslations } from "next-intl/server";
import { CourseDetailHero, FeaturesSection, TestimonialsSection } from "@/components/site/academy/sections";

export async function generateMetadata() {
  const t = await getTranslations("AcademyCourseUltimateCadPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <CourseDetailHero />
      <FeaturesSection />
      <TestimonialsSection />
    </>
  );
}
