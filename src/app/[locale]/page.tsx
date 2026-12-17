import { getTranslations } from "next-intl/server";
import { BrandSplit } from "@/components/site/home/brand-split";
import { BackstageAndAcademy, FinalCta } from "@/components/site/home/closing-sections";
import { CreationProcess } from "@/components/site/home/creation-process";
import { Hero } from "@/components/site/home/hero";
import { HomeLoader } from "@/components/site/home/home-loader";
import { SelectedWork } from "@/components/site/home/selected-work";

export async function generateMetadata() {
  const t = await getTranslations("HomePage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <HomeLoader />
      <Hero />
      <CreationProcess />
      <BrandSplit />
      <BackstageAndAcademy />
      <SelectedWork />
      <FinalCta />
    </>
  );
}
