import { Badge } from "@/components/platform/badge";
import type { ProjectStatus } from "@/lib/mock/projects";

const STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; variant: "default" | "secondary" | "outline"; tone: "new" | "approve" | "design" | "done" | "muted" }
> = {
  pending: { label: "Pending", variant: "outline", tone: "new" },
  awaitingApproval: { label: "Awaiting approval", variant: "secondary", tone: "approve" },
  inProduction: { label: "In progress", variant: "secondary", tone: "design" },
  delivered: { label: "Completed", variant: "default", tone: "done" },
  archived: { label: "Archived", variant: "outline", tone: "muted" },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const { label, variant, tone } = STATUS_CONFIG[status];
  return (
    <Badge variant={variant} tone={tone}>
      {label}
    </Badge>
  );
}
