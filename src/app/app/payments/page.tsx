import { PaymentsTable } from "@/components/client-area/payments-table";
import { mockPayments } from "@/lib/mock/payments";

export const metadata = { title: "Payments" };

export default function PaymentsPage() {
  return <PaymentsTable payments={mockPayments} />;
}
