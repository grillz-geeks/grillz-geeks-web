import { getTranslations } from "next-intl/server";
import { CoursesPageHero, CoursesSection, FeaturesSection } from "@/components/site/academy/sections";

export async function generateMetadata() {
  const t = await getTranslations("AcademyCoursesPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <CoursesPageHero />
      <CoursesSection />
      <FeaturesSection />
    </>
  );
}
