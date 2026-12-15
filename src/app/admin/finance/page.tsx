import { redirect } from "next/navigation";
import { InvoiceDocumentsTable } from "@/components/admin/invoice-documents-table";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { TeamPayoutsTable } from "@/components/admin/team-payouts-table";
import { Badge } from "@/components/platform/badge";
import { BentoTile } from "@/components/platform/bento-tile";
import { getCurrentUser } from "@/lib/auth/current-user";
import {
  billableOrders,
  collaboratorOwedAmount,
  collaboratorPercentage,
  getMockCollaboratorByEmail,
  mockCollaboratorPayouts,
  mockInvoiceFiles,
  ordersForCollaborator,
} from "@/lib/mock/admin";

export const metadata = { title: "Invoices" };

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

const KPI_ROW: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: 16,
};

function MyPayouts({ email }: { email: string }) {
  const collaborator = getMockCollaboratorByEmail(email);
  const orders = collaborator ? ordersForCollaborator(collaborator.id) : [];
  const completed = orders.filter((o) => o.stage === "delivered" || o.stage === "archived");
  const owed = collaborator ? collaboratorOwedAmount(collaborator.id) : 0;
  const payout = collaborator ? mockCollaboratorPayouts[collaborator.id] : undefined;

  return (
    <>
      <div>
        <h1 className="page-title">My payouts</h1>
        <p className="muted">
          Earnings from orders assigned to you
          {collaborator ? ` (${collaboratorPercentage(collaborator)}% per order)` : ""}.
        </p>
      </div>

      <div style={KPI_ROW}>
        <BentoTile label="Assigned orders" value={orders.length} />
        <BentoTile label="Completed" value={completed.length} />
        <BentoTile label="Total owed" value={formatCurrency(owed)} tone="navy" />
      </div>

      <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <p className="text-sm" style={{ margin: 0 }}>Payout status</p>
        <Badge tone={payout?.status === "paid" ? "done" : "approve"}>
          {payout?.status === "paid" ? `Paid on ${payout.paidAt}` : "Pending"}
        </Badge>
      </div>

      <div>
        <h2 className="card-title" style={{ fontSize: 18, marginBottom: 10 }}>Completed orders</h2>
        <div className="card p0">
          {completed.length === 0 ? (
            <p className="muted" style={{ padding: 20 }}>No completed orders yet.</p>
          ) : (
            <table className="gg-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Client</th>
                  <th>Order value</th>
                  <th>Your %</th>
                  <th>Your earnings</th>
                </tr>
              </thead>
              <tbody>
                {completed.map((order) => (
                  <tr key={order.id}>
                    <td className="muted">{order.orderNumber}</td>
                    <td style={{ fontWeight: 600 }}>{order.client}</td>
                    <td className="muted">{formatCurrency(order.paymentAmount)}</td>
                    <td className="muted">{order.collaboratorPercentage}%</td>
                    <td>
                      {formatCurrency(
                        (order.paymentAmount * (order.collaboratorPercentage ?? 0)) / 100,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

/**
 * Invoices — markup e classes literais do artefato Admin aprovado
 * (.page-title / tiles bento / .gg-table, ver admin-theme.css).
 */
export default async function AdminFinancePage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");

  if (currentUser.role === "employee") {
    return <MyPayouts email={currentUser.email} />;
  }

  const orders = billableOrders();
  const paid = orders.filter((o) => o.paymentStatus === "paid").reduce((s, o) => s + o.paymentAmount, 0);
  const pending = orders
    .filter((o) => o.paymentStatus === "pending")
    .reduce((s, o) => s + o.paymentAmount, 0);
  const overdue = orders
    .filter((o) => o.paymentStatus === "overdue")
    .reduce((s, o) => s + o.paymentAmount, 0);

  return (
    <>
      <div>
        <h1 className="page-title">Invoices</h1>
        <p className="muted">Financial overview, receivables and invoice documents.</p>
      </div>

      <div style={KPI_ROW}>
        <BentoTile label="Paid" value={formatCurrency(paid)} tone="done" />
        <BentoTile label="Pending" value={formatCurrency(pending)} tone="approve" />
        <BentoTile label="Overdue" value={formatCurrency(overdue)} tone="late" />
      </div>

      <div>
        <h2 className="card-title" style={{ fontSize: 18, marginBottom: 10 }}>Receivables</h2>
        <div className="card p0">
          <table className="gg-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Order #</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td style={{ fontWeight: 600 }}>{order.client}</td>
                  <td className="muted">{order.receivedAt}</td>
                  <td>{formatCurrency(order.paymentAmount)}</td>
                  <td className="muted">{order.orderNumber}</td>
                  <td>
                    <OrderPaymentStatusBadge status={order.paymentStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="card-title" style={{ fontSize: 18, marginBottom: 10 }}>Invoice documents</h2>
        <div className="card p0">
          <InvoiceDocumentsTable orders={orders} invoiceFiles={mockInvoiceFiles} />
        </div>
      </div>

      <div>
        <h2 className="card-title" style={{ fontSize: 18, marginBottom: 10 }}>Team payouts</h2>
        <div className="card p0">
          <TeamPayoutsTable />
        </div>
      </div>
    </>
  );
}
