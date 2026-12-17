import { getTranslations } from "next-intl/server";
import { Hero, QuestionList } from "@/components/site/faq/sections";

export async function generateMetadata() {
  const t = await getTranslations("ServicesFaqPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <Hero />
      <QuestionList />
    </>
  );
}
