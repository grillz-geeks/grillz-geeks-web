import type { ComponentType, ReactNode } from "react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { cn } from "@/lib/utils";

/**
 * Empty state padrão da plataforma (Admin + Área do cliente) — em cima do
 * bloco `Empty` do shadcn/ui (ícone com moldura + título + descrição,
 * centralizado, dentro de um container com borda tracejada). Substitui os
 * antigos `<p className="muted">texto</p>` soltos. `children` (opcional) é
 * pra uma ação logo abaixo do texto (ex: botão "Add measurements").
 */
export function ListEmptyState({
  icon: Icon,
  title,
  description,
  className,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Empty className={cn("border", className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon className="icon" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description ? <EmptyDescription>{description}</EmptyDescription> : null}
      </EmptyHeader>
      {children ? <EmptyContent>{children}</EmptyContent> : null}
    </Empty>
  );
}
