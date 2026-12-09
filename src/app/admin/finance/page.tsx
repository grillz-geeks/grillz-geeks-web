import { redirect } from "next/navigation";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { InvoiceDocumentsTable } from "@/components/admin/invoice-documents-table";
import { TeamPayoutsTable } from "@/components/admin/team-payouts-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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

function MyPayouts({ email }: { email: string }) {
  const collaborator = getMockCollaboratorByEmail(email);
  const orders = collaborator ? ordersForCollaborator(collaborator.id) : [];
  const completed = orders.filter((o) => o.stage === "delivered" || o.stage === "archived");
  const owed = collaborator ? collaboratorOwedAmount(collaborator.id) : 0;
  const payout = collaborator ? mockCollaboratorPayouts[collaborator.id] : undefined;

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">My payouts</h1>
        <p className="text-muted-foreground">
          Earnings from orders assigned to you
          {collaborator ? ` (${collaboratorPercentage(collaborator)}% per order)` : ""}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Assigned orders</p>
            <p className="text-2xl font-semibold">{orders.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="text-2xl font-semibold">{completed.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total owed</p>
            <p className="text-2xl font-semibold">{formatCurrency(owed)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex items-center justify-between pt-6">
          <p className="text-sm">Payout status</p>
          <Badge variant={payout?.status === "paid" ? "default" : "secondary"}>
            {payout?.status === "paid" ? `Paid on ${payout.paidAt}` : "Pending"}
          </Badge>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Completed orders</h2>
        <Card className="p-0">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Order value</TableHead>
                  <TableHead>Your %</TableHead>
                  <TableHead>Your earnings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {completed.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No completed orders yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  completed.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="text-muted-foreground">{order.orderNumber}</TableCell>
                      <TableCell className="font-medium">{order.client}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatCurrency(order.paymentAmount)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {order.collaboratorPercentage}%
                      </TableCell>
                      <TableCell>
                        {formatCurrency(
                          (order.paymentAmount * (order.collaboratorPercentage ?? 0)) / 100,
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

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
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Invoices</h1>
        <p className="text-muted-foreground">Financial overview, receivables and invoice documents.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Paid</p>
            <p className="text-2xl font-semibold">{formatCurrency(paid)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-semibold">{formatCurrency(pending)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Overdue</p>
            <p className="text-2xl font-semibold">{formatCurrency(overdue)}</p>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Receivables</h2>
        <Card className="p-0">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Order #</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.client}</TableCell>
                    <TableCell className="text-muted-foreground">{order.receivedAt}</TableCell>
                    <TableCell>{formatCurrency(order.paymentAmount)}</TableCell>
                    <TableCell className="text-muted-foreground">{order.orderNumber}</TableCell>
                    <TableCell>
                      <OrderPaymentStatusBadge status={order.paymentStatus} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Invoice documents</h2>
        <Card className="p-0">
          <CardContent className="p-0">
            <InvoiceDocumentsTable orders={orders} invoiceFiles={mockInvoiceFiles} />
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Team payouts</h2>
        <Card className="p-0">
          <CardContent className="p-0">
            <TeamPayoutsTable />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
