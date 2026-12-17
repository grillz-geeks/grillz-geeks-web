import { getTranslations } from "next-intl/server";
import { CasesComingSoon, Hero } from "@/components/site/works/sections";

export async function generateMetadata() {
  const t = await getTranslations("WorksPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <Hero />
      <CasesComingSoon />
    </>
  );
}
