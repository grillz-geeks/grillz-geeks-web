import { ToneBadge } from "@/components/platform/tone-badge";
import type { StatusTone } from "@/components/platform/status-tone";
import type { OrderPaymentStatus } from "@/lib/mock/admin";

const STATUS_CONFIG: Record<OrderPaymentStatus, { label: string; tone: StatusTone }> = {
  paid: { label: "Paid", tone: "done" },
  pending: { label: "Pending", tone: "approve" },
  overdue: { label: "Overdue", tone: "late" },
};

export function OrderPaymentStatusBadge({ status }: { status: OrderPaymentStatus }) {
  const { label, tone } = STATUS_CONFIG[status];
  return <ToneBadge tone={tone}>{label}</ToneBadge>;
}
