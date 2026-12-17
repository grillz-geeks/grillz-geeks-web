import { getTranslations } from "next-intl/server";
import { Hero, ProposalForm } from "@/components/site/contact/sections";

export async function generateMetadata() {
  const t = await getTranslations("ContactPage");
  return { title: t("title") };
}

export default function Page() {
  return (
    <>
      <Hero />
      <ProposalForm />
    </>
  );
}
