import { getTranslations } from "next-intl/server";
import { Cta, Founder, Hero, ServicesGallery, Story } from "@/components/site/about/sections";

export async function generateMetadata() {
  const t = await getTranslations("AboutPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <Hero />
      <ServicesGallery />
      <Story />
      <Founder />
      <Cta />
    </>
  );
}
