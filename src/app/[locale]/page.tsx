import { getTranslations } from "next-intl/server";
import { BrandSplit } from "@/components/site/home/brand-split";
import { BackstageAndAcademy, FinalCta } from "@/components/site/home/closing-sections";
import { Hero } from "@/components/site/home/hero";
import { HomeLoader } from "@/components/site/home/home-loader";

export async function generateMetadata() {
  const t = await getTranslations("HomePage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <HomeLoader />
      <Hero />
      <BrandSplit />
      <BackstageAndAcademy />
      <FinalCta />
    </>
  );
}
