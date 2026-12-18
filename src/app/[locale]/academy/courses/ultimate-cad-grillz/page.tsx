import { getTranslations } from "next-intl/server";
import {
  CourseCommunitySection,
  CourseDetailHero,
  CourseFinalCtaSection,
  CourseInstructorSection,
  CourseOutcomesSection,
  CoursePlanSection,
  CourseStoriesSection,
  CourseWorkflowsSection,
} from "@/components/site/academy/sections";

export async function generateMetadata() {
  const t = await getTranslations("AcademyCourseUltimateCadPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <CourseDetailHero />
      <CourseInstructorSection />
      <CourseWorkflowsSection />
      <CoursePlanSection />
      <CourseOutcomesSection />
      <CourseStoriesSection />
      <CourseCommunitySection />
      <CourseFinalCtaSection />
    </>
  );
}
