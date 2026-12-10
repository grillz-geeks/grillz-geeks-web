import { cn } from "@/lib/utils";

/**
 * Badge da plataforma — usa as classes literais do artefato aprovado
 * (.badge + .badge-{variant} + .tone-{tone}), definidas em
 * src/app/admin/admin-theme.css e src/app/app/client-theme.css.
 * Não inventar cor nova aqui: se precisar de um tom novo, ele tem que
 * vir de um artefato aprovado.
 */
export function Badge({
  variant = "secondary",
  tone,
  className,
  style,
  children,
}: {
  variant?: "default" | "secondary" | "outline" | "destructive";
  tone?: "new" | "design" | "review" | "approve" | "done" | "late" | "muted";
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("badge", `badge-${variant}`, tone && `tone-${tone}`, className)} style={style}>
      {children}
    </span>
  );
}
