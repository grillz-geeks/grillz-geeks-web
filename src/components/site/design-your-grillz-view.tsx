"use client";

/**
 * Página pública "Design your Grillz" — mesmo seletor "Design it" do
 * passo "Teeth & finish" do fluxo New order (`new-order-flow.tsx`),
 * como a Thais confirmou ("a tela 'design your grillz' é igual a 'new
 * order' da plataforma"). Aqui é captação de lead sem login.
 *
 * A versão B2B ("Design your client's Grillz") reusa este mesmo
 * componente, só trocando o namespace de tradução (`namespace`) — o
 * seletor e o fluxo são idênticos, muda apenas o texto (falar do
 * cliente final, não de "você"). Os pedidos são gravados no servidor;
 * a confirmação só aparece quando o banco aceita o envio.
 */
import { useReducer, useState } from "react";
import { useTranslations } from "next-intl";
import { ToothSelector } from "@/components/client-area/tooth-selector";
import { estimate, money } from "@/lib/ggx/design-estimate";
import { INITIAL_SELECTOR_STATE, selectorReducer } from "@/lib/ggx/tooth-selector-state";
import { submitPublicDesign } from "@/lib/orders/public-leads";

export function DesignYourGrillzView({
  namespace = "DesignYourGrillzPage",
}: {
  namespace?: "DesignYourGrillzPage" | "DesignYourClientsGrillzPage";
}) {
  const t = useTranslations(namespace);
  const [selector, dispatch] = useReducer(selectorReducer, INITIAL_SELECTOR_STATE);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [step, setStep] = useState<"build" | "review" | "done">("build");
  const [pending, setPending] = useState(false);
  const [sendError, setSendError] = useState(false);

  const teeth = selector.top.length + selector.bot.length + Object.keys(selector.gaps).length;
  const est = estimate(selector);

  return (
    <div className="np-site">
      <section className="bg-(--site-navy) py-16 text-white sm:py-20" data-reveal-hero>
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <p className="fd text-xs font-semibold tracking-[0.3em] text-(--site-yellow) uppercase">
            {t("eyebrow")}
          </p>
          <h1
            className="fd mt-4 max-w-2xl text-3xl leading-[1.05] font-black text-(--site-yellow) uppercase sm:text-5xl"
            style={{ fontFamily: "var(--font-site-display)" }}
          >
            {t("title")}
          </h1>
          <p className="mt-4 max-w-xl text-sm text-white/70">{t("intro")}</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12">
        {step === "build" && (
          <form
            className="mt-10 space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              setStep("review");
            }}
          >
            <ToothSelector state={selector} dispatch={dispatch} />
            <div className="np-field">
              <label htmlFor="dyg-notes">{t("notesLabel")}</label>
              <textarea id="dyg-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t("notesPlaceholder")} />
            </div>
            <div className="np-actions">
              <button type="submit" className="np-cta" disabled={teeth === 0 && selector.imgs.length === 0 && selector.texts.length === 0}>
                {t("reviewCta")}
                <i>↗</i>
              </button>
            </div>
          </form>
        )}

        {step === "review" && (
          <div className="mt-10 max-w-xl">
            <h2 className="np-steph">{t("reviewTitle")}</h2>
            <dl className="np-sum">
              <div>
                <div className="row">
                  <span>{t("teethLabel")}</span>
                  <span>{teeth || "—"}</span>
                </div>
                <div className="row">
                  <span>{t("finishLabel")}</span>
                  <span>
                    {selector.metal} · {selector.finish} · {selector.stones}
                  </span>
                </div>
              </div>
              <div>
                <div className="row t">
                  <span>{t("priceLabel")}</span>
                  <span>
                    {est.custom
                      ? t("priceCustom")
                      : est.f + est.d
                        ? est.lo === est.hi
                          ? money(est.lo)
                          : `${money(est.lo)} – ${money(est.hi)}`
                        : "—"}
                  </span>
                </div>
              </div>
            </dl>
            <form
              className="mt-8 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                setPending(true);
                setSendError(false);
                try {
                  const result = await submitPublicDesign({
                    name, email, notes,
                    audience: namespace === "DesignYourClientsGrillzPage" ? "business" : "consumer",
                    selector,
                  });
                  if (result.ok) setStep("done");
                  else setSendError(true);
                } catch {
                  setSendError(true);
                } finally {
                  setPending(false);
                }
              }}
            >
              <div className="np-field">
                <label htmlFor="dyg-name">{t("nameLabel")}</label>
                <input id="dyg-name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="np-field">
                <label htmlFor="dyg-email">{t("emailLabel")}</label>
                <input id="dyg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="np-actions">
                <button type="button" className="np-link" onClick={() => setStep("build")}>
                  {t("backCta")}
                </button>
                <button type="submit" className="np-cta" disabled={pending}>
                  {t("submitCta")}
                  <i>↗</i>
                </button>
              </div>
              {sendError && <p role="alert" className="text-sm text-red-700">{t("sendError")}</p>}
            </form>
          </div>
        )}

        {step === "done" && (
          <div className="mt-10 max-w-xl np-note">
            <p className="font-medium">{t("doneTitle")}</p>
            <p>{t("doneBody")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
