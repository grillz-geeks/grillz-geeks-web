import { getTranslations } from "next-intl/server";
import { DesignYourGrillzView } from "@/components/site/design-your-grillz-view";

export async function generateMetadata() {
  const t = await getTranslations("DesignYourClientsGrillzPage");
  return { title: t("title") };
}

export default function Page() {
  return <DesignYourGrillzView namespace="DesignYourClientsGrillzPage" />;
}
