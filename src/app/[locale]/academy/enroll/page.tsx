import { getTranslations } from "next-intl/server";
import { EnrollSection } from "@/components/site/academy/sections";

export async function generateMetadata() {
  const t = await getTranslations("AcademyEnrollPage");
  return { title: t("title") };
}

export default function Page() {
  return <EnrollSection />;
}
