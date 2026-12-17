"use client";

/**
 * "Custom Grillz" — porte do fluxo `identity` → `custom`/`newproject` do
 * protótipo `site/index.html` (sem login). A etapa `custom`/`newproject`
 * do protótipo roda o MESMO motor que a Área do cliente já usa em "New
 * order" (`NewOrderFlow` — telas start/describe/design/batch/confirm/
 * sent), reaproveitado aqui em vez de reconstruído. Simplificação
 * consciente: as telas do `NewOrderFlow` ficam em inglês mesmo em /pt,
 * igual o seletor "Design it" já embutido nele faz em `/design-your-grillz`
 * — a plataforma logada roda sempre em inglês (ver CLAUDE.md) e esse
 * motor é compartilhado com ela.
 */
import { useState } from "react";
import { NewOrderFlow } from "@/components/client-area/new-order-flow";
import { BusinessIdentityScreen, type BusinessIdentity } from "./business-identity";

export function CustomGrillzView() {
  const [identity, setIdentity] = useState<BusinessIdentity | null>(null);

  if (!identity) {
    return <BusinessIdentityScreen onContinue={setIdentity} />;
  }

  return (
    <div className="np-site">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <NewOrderFlow backHref="/" backLabel="Back to home" doneHref="/" doneLabel="Back to home" identity={identity} />
      </div>
    </div>
  );
}
