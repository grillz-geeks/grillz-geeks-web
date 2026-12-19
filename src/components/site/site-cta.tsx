import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { Children } from "react";
import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { ScrambleText } from "@/components/site/scramble-text";

type Variant = "primary" | "secondary" | "outline" | "outline-light" | "inverse";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-(--site-yellow) text-(--site-navy)",
  secondary: "bg-(--site-navy) text-white",
  outline: "border border-(--site-navy) text-(--site-navy) hover:bg-(--site-navy) hover:text-white",
  "outline-light": "border border-white/30 text-white hover:border-white hover:bg-white/10",
  inverse: "border-2 border-white bg-white text-(--site-navy) shadow-[inset_0_0_0_2px_var(--site-navy)]",
};

const CIRCLE_CLASSES: Record<string, string> = {
  primary: "bg-(--site-navy) text-(--site-yellow)",
  secondary: "bg-white text-(--site-navy)",
  inverse: "bg-(--site-navy) text-white",
};

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "px-4 py-2 text-xs font-semibold",
  md: "px-6 py-3 text-sm font-bold",
  lg: "px-8 py-4 text-sm font-bold",
};

/**
 * Procura o texto direto entre os filhos (o rótulo do botão) e troca só
 * ele pelo ScrambleText — alguns CTAs têm um ícone/seta junto do texto
 * como filho avulso (ex: header.tsx, business-identity.tsx), e só o
 * texto decodifica no protótipo, não o ícone.
 */
function withScrambleLabel(children: ReactNode): ReactNode {
  if (typeof children === "string") return <ScrambleText text={children} />;
  const kids = Children.toArray(children);
  const labelIndex = kids.findIndex((kid) => typeof kid === "string" && kid.trim() !== "");
  if (labelIndex === -1) return children;
  return kids.map((kid, i) =>
    i === labelIndex ? <ScrambleText key="gg-scramble-label" text={kid as string} /> : kid,
  );
}

type SiteCtaProps = {
  children: ReactNode;
  variant?: Variant;
  /** Mostra o círculo com a seta que gira 45° no hover (só variantes primary/secondary). */
  icon?: boolean;
  /** "sm" (px-4 py-2, texto xs) · "md" (padrão, px-6 py-3) · "lg" (px-8 py-4) — usado nos CTAs finais de página. */
  size?: "sm" | "md" | "lg";
  className?: string;
  style?: CSSProperties;
  href?: string;
  external?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: MouseEventHandler;
};

/**
 * Botão/link reutilizável do site público — centraliza o estilo (pílula,
 * padding, variantes) e o motion de hover/active que estava reimplementado
 * (e inconsistente) em cada página. Porte literal do "gg-button" do
 * protótipo: cantos CAD + rótulo "decode" (ver .site-cta em site.css e
 * src/components/site/scramble-text.tsx), sem escala/opacity na pílula
 * em si no hover (o protótipo não tem isso — só os cantos e o círculo
 * giram), "press" de 0.98 no clique, e o círculo com seta que gira 45°.
 */
export function SiteCta({
  children,
  variant = "primary",
  icon = false,
  size = "md",
  className = "",
  style,
  href,
  external,
  type = "button",
  disabled,
  onClick,
}: SiteCtaProps) {
  const base =
    `site-cta group relative inline-flex w-fit items-center gap-2 rounded-full ${SIZE_CLASSES[size]} ` +
    "transition-transform duration-300 ease-out active:scale-[0.98] active:duration-75 " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--site-yellow) " +
    "disabled:pointer-events-none disabled:opacity-50";

  const classes = `${base} ${VARIANT_CLASSES[variant]} ${className}`.trim();
  const circleClass = CIRCLE_CLASSES[variant];

  const content = (
    <>
      {withScrambleLabel(children)}
      {icon && circleClass && (
        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ease-out group-hover:rotate-45 ${circleClass}`}
        >
          <ArrowUpRight className="size-3.5" />
        </span>
      )}
    </>
  );

  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noreferrer" className={classes} style={style} onClick={onClick}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} style={style} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} style={style} disabled={disabled} onClick={onClick}>
      {content}
    </button>
  );
}
