import { getTranslations } from "next-intl/server";
import { CustomGrillzView } from "@/components/site/custom-grillz/custom-grillz-view";

export async function generateMetadata() {
  const t = await getTranslations("CustomGrillzPage");
  return { title: t("title") };
}

export default function Page() {
  return <CustomGrillzView />;
}
