import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function generateMetadata() {
  const t = await getTranslations("ServicesB2bCadPage");
  return { title: t("title") };
}

export default async function Page() {
  const t = await getTranslations("ServicesB2bCadPage");
  return <main className="services-detail"><p className="services-kicker">[ Industry / CAD ]</p><h1>{t("headline")}</h1><p>{t("intro")}</p><div className="services-detail-grid">{["scope", "renders", "files"].map((key, i) => <article key={key}><small>0{i+1}</small><h2>{t(`${key}.title`)}</h2><p>{t(`${key}.description`)}</p></article>)}</div><Link className="services-button" href="/services/b2b/contact">{t("cta")} ↗</Link></main>;
}
