import { Badge } from "@/components/platform/badge";
import type { OrderPaymentStatus } from "@/lib/mock/admin";

const STATUS_CONFIG: Record<
  OrderPaymentStatus,
  { label: string; variant: "default" | "secondary" | "destructive"; tone: "done" | "approve" | "late" }
> = {
  paid: { label: "Paid", variant: "default", tone: "done" },
  pending: { label: "Pending", variant: "secondary", tone: "approve" },
  overdue: { label: "Overdue", variant: "destructive", tone: "late" },
};

export function OrderPaymentStatusBadge({ status }: { status: OrderPaymentStatus }) {
  const { label, variant, tone } = STATUS_CONFIG[status];
  return (
    <Badge variant={variant} tone={tone}>
      {label}
    </Badge>
  );
}
