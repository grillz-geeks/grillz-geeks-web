import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import { Link } from "@/i18n/navigation";

type Variant = "primary" | "secondary" | "outline" | "outline-light";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-(--site-yellow) text-(--site-navy)",
  secondary: "bg-(--site-navy) text-white",
  outline: "border border-(--site-navy) text-(--site-navy) hover:bg-(--site-navy) hover:text-white",
  "outline-light": "border border-white/30 text-white hover:border-white hover:bg-white/10",
};

const CIRCLE_CLASSES: Record<string, string> = {
  primary: "bg-(--site-navy) text-(--site-yellow)",
  secondary: "bg-white text-(--site-navy)",
};

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "px-4 py-2 text-xs font-semibold",
  md: "px-6 py-3 text-sm font-bold",
  lg: "px-8 py-4 text-sm font-bold",
};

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
 * (e inconsistente) em cada página. Porte simplificado do "gg-button" do
 * protótipo: sem o efeito de scramble de texto no hover (dependeria de um
 * sistema de medição de fonte à parte), mas com o mesmo espírito — escala
 * no hover, leve "press" no clique, e o círculo com seta que gira 45°.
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
    `group inline-flex w-fit items-center gap-2 rounded-full ${SIZE_CLASSES[size]} ` +
    "transition-[transform,opacity] duration-300 ease-out hover:scale-[1.03] hover:opacity-90 " +
    "active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--site-yellow) " +
    "disabled:pointer-events-none disabled:opacity-50";

  const classes = `${base} ${VARIANT_CLASSES[variant]} ${className}`.trim();
  const circleClass = CIRCLE_CLASSES[variant];

  const content = (
    <>
      {children}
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
