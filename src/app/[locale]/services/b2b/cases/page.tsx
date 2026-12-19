import { getTranslations } from "next-intl/server";
import { Hero } from "@/components/site/works/sections";
import { CasesGallery } from "@/components/site/works/cases-gallery";

export async function generateMetadata() {
  const t = await getTranslations("ServicesB2bCasesPage");
  return { title: t("title") };
}

export default function Page() { return <><Hero /><CasesGallery /></>; }
