import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { ButtonHTMLAttributes } from "react";

/**
 * Botão do design system (design-system-v2/components.css, .gg-button
 * .gg-button--brand): pílula navy, texto branco, círculo branco com seta
 * no fim. Porte literal das cores/medidas/variante "brand" (fundo navy +
 * círculo branco), sem a animação de "decode" do texto em hover (precisa
 * da fonte Doto + um script à parte) nem o spinner CAD de carregamento —
 * só troca o texto durante o carregamento, como já fazia antes.
 */
export function SubmitButton({
  children,
  ...buttonProps
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="submit" className="site-gg-button w-full" {...buttonProps}>
      <span>{children}</span>
      <span className="site-gg-button__circle" aria-hidden="true">
        <ArrowUpRight weight="bold" />
      </span>
    </button>
  );
}
