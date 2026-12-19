import { getTranslations } from "next-intl/server";
import { ServicesLanding } from "@/components/site/services/landing";

export async function generateMetadata() {
  const t = await getTranslations("ServicesB2bPage");
  return { title: t("title") };
}

export default function Page() { return <ServicesLanding audience="b2b" />; }
