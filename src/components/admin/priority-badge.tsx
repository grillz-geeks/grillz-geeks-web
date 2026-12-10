import { ToneBadge } from "@/components/platform/tone-badge";

export function PriorityBadge({ priority }: { priority: "urgent" | "normal" }) {
  if (priority === "normal") return null;
  return <ToneBadge tone="late">Urgent</ToneBadge>;
}
