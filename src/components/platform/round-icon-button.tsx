import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Botão redondo de ícone da topbar (notificações, etc.), com um ponto
 * dourado opcional pra indicar novidade.
 */
export function RoundIconButton({
  className,
  showDot,
  ...props
}: ComponentProps<"button"> & { showDot?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center rounded-full border border-(--sidebar-border) bg-white text-(--navy) transition-colors hover:bg-(--lav-2)",
        className,
      )}
      {...props}
    >
      {props.children}
      {showDot ? (
        <i
          aria-hidden="true"
          className="absolute top-1 right-1 size-2 rounded-full bg-(--gold) ring-2 ring-white"
        />
      ) : null}
    </button>
  );
}
