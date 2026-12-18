import { Package, Receipt } from "@phosphor-icons/react/dist/ssr";
import { redirect } from "next/navigation";
import { ClickableRow } from "@/components/admin/clickable-row";
import { InvoiceDocumentsTable } from "@/components/admin/invoice-documents-table";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { TeamPayoutsTable } from "@/components/admin/team-payouts-table";
import { Badge } from "@/components/platform/badge";
import { BentoTile } from "@/components/platform/bento-tile";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getPayoutStatus, getPayouts } from "@/lib/finance/payouts-data";
import { getOrders } from "@/lib/orders/orders-data";
import {
  collaboratorPercentage,
  getMockCollaboratorByEmail,
  mockInvoiceFiles,
  type MockOrder,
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

const KPI_ROW_4: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  gap: 16,
};

/** As 3 caixas KPI são `.card` simples no artefato, não `.tile` bento. */
function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card">
      <p className="card-title muted">{label}</p>
      <p style={{ fontSize: 22, fontWeight: 650 }}>{value}</p>
    </div>
  );
}

async function MyPayouts({ email }: { email: string }) {
  const collaborator = getMockCollaboratorByEmail(email);
  const allOrders = await getOrders();
  const orders = collaborator ? allOrders.filter((o) => o.collaboratorId === collaborator.id) : [];
  const completed = orders.filter((o) => o.stage === "delivered" || o.stage === "archived");
  const owed = completed.reduce(
    (sum, o) => sum + (o.paymentAmount * (o.collaboratorPercentage ?? 0)) / 100,
    0,
  );
  const payout = collaborator ? await getPayoutStatus(collaborator.id) : undefined;

  return (
    <>
      <div>
        <h1 className="page-title">My payouts</h1>
        <p className="muted">
          Earnings from orders assigned to you
          {collaborator
            ? ` (${collaboratorPercentage(collaborator, "single")}% on single orders · ${collaboratorPercentage(collaborator, "recurrent")}% on recurrent orders, unless adjusted for a project)`
            : ""}
          .
        </p>
      </div>

      <div style={KPI_ROW}>
        <KpiCard label="Assigned orders" value={orders.length} />
        <KpiCard label="Completed" value={completed.length} />
        <KpiCard label="Total owed" value={formatCurrency(owed)} />
      </div>

      <div className="card" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 }}>
        <p className="text-sm" style={{ margin: 0 }}>Payout status</p>
        <Badge tone={payout?.status === "paid" ? "done" : "approve"}>
          {payout?.status === "paid" ? `Paid on ${payout.paidAt}` : "Pending"}
        </Badge>
      </div>

      <div>
        <h2 className="card-title" style={{ fontSize: 16, marginBottom: 12 }}>Completed orders</h2>
        <div className="card p0">
          {completed.length === 0 ? (
            <ListEmptyState icon={Package} title="No completed orders yet." />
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
 * (.page-title / .tile.navy.rev-tile / .card simples pros 3 KPIs /
 * .gg-table, ver admin-theme.css). As linhas de Receivables navegam
 * pro detalhe do pedido igual ao artefato (tr.clickable).
 */
export default async function AdminFinancePage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");

  if (currentUser.role === "employee") {
    return <MyPayouts email={currentUser.email} />;
  }

  const allOrders = await getOrders();
  const orders = allOrders.filter((o: MockOrder) => o.paymentAmount > 0);
  const paid = orders.filter((o) => o.paymentStatus === "paid").reduce((s, o) => s + o.paymentAmount, 0);
  const pending = orders
    .filter((o) => o.paymentStatus === "pending")
    .reduce((s, o) => s + o.paymentAmount, 0);
  const overdue = orders
    .filter((o) => o.paymentStatus === "overdue")
    .reduce((s, o) => s + o.paymentAmount, 0);
  const revenueThisMonth = paid;
  const payouts = await getPayouts();

  return (
    <>
      <div>
        <h1 className="page-title">Invoices</h1>
        <p className="muted">Financial overview, receivables and invoice documents.</p>
      </div>

      <div style={KPI_ROW_4}>
        <BentoTile
          tone="navy"
          icon={Receipt}
          label="Revenue this month"
          value={formatCurrency(revenueThisMonth)}
          sub="Paid orders only"
          className="rev-tile"
        />
        <KpiCard label="Paid" value={formatCurrency(paid)} />
        <KpiCard label="Pending" value={formatCurrency(pending)} />
        <KpiCard label="Overdue" value={formatCurrency(overdue)} />
      </div>

      <div>
        <h2 className="card-title" style={{ fontSize: 16, marginBottom: 12 }}>Receivables</h2>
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
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: 0 }}>
                    <ListEmptyState icon={Receipt} title="No receivables yet." />
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <ClickableRow key={order.id} href={`/admin/production/${order.id}`}>
                    <td style={{ fontWeight: 600 }}>{order.client}</td>
                    <td className="muted">{order.receivedAt}</td>
                    <td>{formatCurrency(order.paymentAmount)}</td>
                    <td className="muted">{order.orderNumber}</td>
                    <td>
                      <OrderPaymentStatusBadge status={order.paymentStatus} />
                    </td>
                  </ClickableRow>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="card-title" style={{ fontSize: 16, marginBottom: 12 }}>Invoice documents</h2>
        <div className="card p0">
          <InvoiceDocumentsTable orders={orders} invoiceFiles={mockInvoiceFiles} />
        </div>
      </div>

      <div>
        <h2 className="card-title" style={{ fontSize: 16, marginBottom: 12 }}>Team payouts</h2>
        <div className="card p0">
          <TeamPayoutsTable orders={allOrders} payouts={payouts} />
        </div>
      </div>
    </>
  );
}
