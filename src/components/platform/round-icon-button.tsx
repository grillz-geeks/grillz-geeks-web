import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Botão redondo de ícone da topbar (.roundbtn / .dot, classes literais
 * do artefato aprovado — ver src/app/admin/admin-theme.css).
 */
export function RoundIconButton({
  className,
  showDot,
  ...props
}: ComponentProps<"button"> & { showDot?: boolean }) {
  return (
    <button type="button" className={cn("roundbtn", className)} {...props}>
      {props.children}
      {showDot ? <i aria-hidden="true" className="dot" /> : null}
    </button>
  );
}
