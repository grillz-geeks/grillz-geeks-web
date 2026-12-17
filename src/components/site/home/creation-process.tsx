import { useTranslations } from "next-intl";

/**
 * "One idea. Every step visible." — no protótipo (site/index.html) é uma
 * seção <gg-creation-process> com scroll-jacking (a tela fica travada
 * enquanto 6 etapas avançam). Aqui replico o conteúdo real das 6 etapas
 * (mesmos títulos/descrições) num layout mais simples de scroll normal
 * (lista empilhada, sem travar o scroll) — decisão registrada em
 * revisao-paginas-extras.md (seção 9F do skill design-consistente:
 * divergência de implementação documentada, conteúdo preservado).
 */
const STEPS = ["sketch", "scan", "model", "gems", "render", "delivery"] as const;

export function CreationProcess() {
  const t = useTranslations("HomePage.creationProcess");

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <h2 className="fd max-w-xl text-3xl font-bold text-(--site-navy) sm:text-4xl">
          {t("heading")}
        </h2>

        <ol className="mt-12 flex flex-col">
          {STEPS.map((step, index) => (
            <li
              key={step}
              className="fd flex flex-col gap-2 border-t border-(--site-border) py-8 sm:flex-row sm:items-baseline sm:gap-10 last:border-b"
              style={{ transitionDelay: `${index * 60}ms` }}
            >
              <span className="font-mono text-sm text-(--site-text-secondary)">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-xl font-bold text-(--site-navy) sm:w-2/5 sm:text-2xl">
                {t(`steps.${step}.title`)}
              </h3>
              <p className="max-w-lg text-(--site-text-secondary)">{t(`steps.${step}.description`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
