import { getTranslations } from "next-intl/server";
import { Hero } from "@/components/site/works/sections";
import { CasesGallery } from "@/components/site/works/cases-gallery";

export async function generateMetadata() {
  const t = await getTranslations("WorksPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <div className="site-light-scene works-page-dec16">
        <Hero />
        <CasesGallery />
      </div>
    </>
  );
}
