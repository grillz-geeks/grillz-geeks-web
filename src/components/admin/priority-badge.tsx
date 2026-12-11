import { Badge } from "@/components/platform/badge";

/** Igual ao priorityBadge() do artefato: só mostra algo quando é urgente. */
export function PriorityBadge({ priority }: { priority: "urgent" | "normal" }) {
  if (priority === "normal") return null;
  return <Badge variant="destructive">Urgent</Badge>;
}
