import { ToneBadge } from "@/components/platform/tone-badge";
import type { StatusTone } from "@/components/platform/status-tone";
import { ORDER_STAGES, type OrderStage } from "@/lib/mock/admin";

export const TONE_BY_STAGE: Record<OrderStage, StatusTone> = {
  newRequest: "new",
  inDesign: "design",
  awaitingApproval: "review",
  needsRevision: "late",
  delivered: "done",
  archived: "muted",
};

const LABEL_BY_STAGE = Object.fromEntries(
  ORDER_STAGES.map((stage) => [stage.value, stage.label]),
) as Record<OrderStage, string>;

export function OrderStageBadge({ stage }: { stage: OrderStage }) {
  return <ToneBadge tone={TONE_BY_STAGE[stage]}>{LABEL_BY_STAGE[stage]}</ToneBadge>;
}
