import { Badge } from "@/components/platform/badge";
import type { PaymentStatus } from "@/lib/mock/payments";

const STATUS_CONFIG: Record<
  PaymentStatus,
  { label: string; variant: "default" | "secondary" | "destructive"; tone: "done" | "approve" | "late" }
> = {
  paid: { label: "Paid", variant: "default", tone: "done" },
  due: { label: "Due", variant: "secondary", tone: "approve" },
  overdue: { label: "Overdue", variant: "destructive", tone: "late" },
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const { label, variant, tone } = STATUS_CONFIG[status];
  return (
    <Badge variant={variant} tone={tone}>
      {label}
    </Badge>
  );
}
