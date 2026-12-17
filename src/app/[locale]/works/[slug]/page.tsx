import { getTranslations } from "next-intl/server";
import { CasesComingSoon } from "@/components/site/works/sections";

export async function generateMetadata() {
  const t = await getTranslations("WorkDetailPage");
  return { title: t("title") };
}

/**
 * Nenhum case de cliente foi autorizado pra mostrar ainda (ver nota em
 * WorksPage.comingSoon) — por isso esta página usa o mesmo aviso
 * "coming soon" da listagem (`CasesComingSoon`) em vez de inventar
 * fotos/descrição de projeto. Quando a Thais aprovar os primeiros
 * cases reais, esta página passa a receber o case pelo `slug` e
 * mostrar a galeria de verdade.
 */
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  await params;
  return <CasesComingSoon />;
}
