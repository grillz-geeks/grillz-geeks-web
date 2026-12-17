import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SiteCta } from "@/components/site/site-cta";

/**
 * "A look at some of our recent work." — no protótipo (<gg-selected-work>)
 * são 3 cases ("Open face"/"Pure form"/"Light and texture") que levam a
 * /works/<slug>. Como nenhum case de cliente foi autorizado ainda (ver
 * src/components/site/works/sections.tsx — CasesComingSoon), os links
 * caem na mesma página "coming soon" do Works; os cartões usam
 * placeholder de imagem em vez de fotos reais (CLAUDE.md: não inventar
 * imagem real).
 */
const ITEMS = ["openFace", "pureForm", "lightAndTexture"] as const;

export function SelectedWork() {
  const t = useTranslations("HomePage.selectedWork");

  return (
    <section className="bg-(--site-mist) py-20 text-(--site-navy)">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="fd flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="max-w-xl text-3xl font-bold sm:text-4xl">{t("heading")}</h2>
            <p className="mt-4 max-w-2xl text-(--site-text-secondary)">{t("description")}</p>
          </div>
          <SiteCta href="/works" variant="outline" className="shrink-0">
            {t("viewAllCta")}
          </SiteCta>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {ITEMS.map((item, index) => (
            <Link
              key={item}
              href={`/works/${t(`items.${item}.slug`)}`}
              className="fd group flex flex-col overflow-hidden rounded-3xl border border-(--site-border) bg-white"
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="flex aspect-[4/3] items-center justify-center bg-(--site-mist) text-xs font-semibold tracking-wide text-(--site-text-secondary) uppercase">
                Placeholder
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold tracking-[0.2em] text-(--site-text-secondary) uppercase">
                  {t(`items.${item}.tag`)}
                </p>
                <h3 className="mt-2 text-xl font-bold group-hover:underline">{t(`items.${item}.title`)}</h3>
                <p className="mt-1 text-sm text-(--site-text-secondary)">{t(`items.${item}.description`)}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
