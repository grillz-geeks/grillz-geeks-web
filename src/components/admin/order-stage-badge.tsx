import { Badge } from "@/components/platform/badge";
import { ORDER_STAGES, type OrderStage } from "@/lib/mock/admin";

type BadgeConfig = {
  variant: "default" | "secondary" | "outline" | "destructive";
  tone: "new" | "design" | "review" | "approve" | "done" | "late" | "muted";
};

/**
 * Variante + tom de cada etapa, igual ao STAGE_BADGE do artefato
 * aprovado (lá tem duas etapas de design — "3D model" e "Render" —
 * que aqui ficam juntas em "inDesign", por isso ela usa o tom
 * "design" das duas).
 */
export const STAGE_BADGE: Record<OrderStage, BadgeConfig> = {
  newRequest: { variant: "outline", tone: "new" },
  inDesign: { variant: "secondary", tone: "design" },
  awaitingApproval: { variant: "secondary", tone: "approve" },
  needsRevision: { variant: "destructive", tone: "late" },
  delivered: { variant: "default", tone: "done" },
  archived: { variant: "outline", tone: "muted" },
};

const LABEL_BY_STAGE = Object.fromEntries(
  ORDER_STAGES.map((stage) => [stage.value, stage.label]),
) as Record<OrderStage, string>;

export function OrderStageBadge({ stage }: { stage: OrderStage }) {
  const cfg = STAGE_BADGE[stage];
  return (
    <Badge variant={cfg.variant} tone={cfg.tone}>
      {LABEL_BY_STAGE[stage]}
    </Badge>
  );
}
