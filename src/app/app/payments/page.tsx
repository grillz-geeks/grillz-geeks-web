import { PaymentsTable } from "@/components/client-area/payments-table";
import { getOrders } from "@/lib/orders/orders-data";
import type { MockPayment, PaymentStatus } from "@/lib/mock/payments";

export const metadata = { title: "Payments" };

function toPaymentStatus(status: "paid" | "pending" | "overdue"): PaymentStatus {
  return status === "pending" ? "due" : status;
}

/**
 * Uma "fatura" neste projeto é só um pedido (`orders`) com valor — não
 * existe uma entidade separada. Pegamos os pedidos reais (getOrders, com
 * o mesmo fallback gracioso pro pedido fictício do resto da plataforma)
 * e mostramos os que têm valor a cobrar.
 */
export default async function PaymentsPage() {
  const orders = await getOrders();
  const payments: MockPayment[] = orders
    .filter((order) => order.paymentAmount > 0)
    .map((order) => ({
      id: order.id,
      projectId: order.id,
      projectName: order.project,
      amount: order.paymentAmount,
      currency: "BRL",
      status: toPaymentStatus(order.paymentStatus),
      dueDate: order.dueDate,
      paidAt: order.paidAt,
    }));

  return <PaymentsTable payments={payments} />;
}
