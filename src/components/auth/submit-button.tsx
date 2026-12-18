import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ScrambleText } from "@/components/site/scramble-text";

/**
 * Botão do design system (design-system-v2/components.css, .gg-button
 * .gg-button--brand): pílula navy, texto branco, círculo branco com seta
 * no fim, cantos CAD + rótulo "decode" no hover/foco. Porte literal das
 * cores/medidas/variante "brand" e do motion do artefato; só troca o
 * texto durante o carregamento (sem spinner CAD), como já fazia antes.
 */
export function SubmitButton({
  children,
  ...buttonProps
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button type="submit" className="site-gg-button w-full" {...buttonProps}>
      {typeof children === "string" ? <ScrambleText text={children} /> : <span>{children}</span>}
      <span className="site-gg-button__circle" aria-hidden="true">
        <ArrowUpRight weight="bold" />
      </span>
    </button>
  );
}
