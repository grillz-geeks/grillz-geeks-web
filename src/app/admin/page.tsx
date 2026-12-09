import { redirect } from "next/navigation";
import { BudgetRequestsCard } from "@/components/admin/budget-requests-card";
import { OrderStageBadge } from "@/components/admin/order-stage-badge";
import { ProductionBoard } from "@/components/admin/production-board";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth/current-user";
import {
  getMockCollaboratorByEmail,
  mockBudgetRequests,
  mockOrders,
  type MockOrder,
} from "@/lib/mock/admin";

export const metadata = { title: "Dashboard" };

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

function averageTurnaroundDays(orders: MockOrder[]) {
  const completed = orders.filter(
    (order) => (order.stage === "delivered" || order.stage === "archived") && order.timeline.length > 1,
  );
  if (completed.length === 0) return null;

  const totalDays = completed.reduce((sum, order) => {
    const start = new Date(order.receivedAt).getTime();
    const end = new Date(order.timeline.at(-1)!.date).getTime();
    return sum + Math.max(Math.round((end - start) / 86_400_000), 0);
  }, 0);

  return Math.round(totalDays / completed.length);
}

export default async function AdminDashboardPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");

  const isEmployee = currentUser.role === "employee";
  const collaborator = isEmployee ? getMockCollaboratorByEmail(currentUser.email) : null;
  const orders = isEmployee
    ? mockOrders.filter((order) => order.collaboratorId === collaborator?.id)
    : mockOrders;

  const inProduction = orders.filter(
    (order) => order.stage !== "newRequest" && order.stage !== "delivered" && order.stage !== "archived",
  ).length;
  const awaitingApproval = orders.filter((order) => order.stage === "awaitingApproval").length;
  const overdue = orders.filter((order) => order.paymentStatus === "overdue").length;
  const revenueThisMonth = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((sum, order) => sum + order.paymentAmount, 0);
  const avgTurnaround = averageTurnaroundDays(orders);

  const upcomingDeadlines = orders
    .filter((order) => order.stage !== "delivered" && order.stage !== "archived" && order.dueDate !== "—")
    .slice()
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr] lg:items-stretch">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Awaiting approval
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{awaitingApproval}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Overdue payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{overdue}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Orders in production
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{inProduction}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Revenue this month
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{formatCurrency(revenueThisMonth)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Avg. turnaround
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">
                {avgTurnaround === null ? "—" : `${avgTurnaround}d`}
              </p>
            </CardContent>
          </Card>
        </div>

        {isEmployee ? (
          <Card className="p-0">
            <CardHeader className="pt-4">
              <CardTitle className="text-base">Your next deadlines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pb-4">
              {upcomingDeadlines.length === 0 ? (
                <p className="text-sm text-muted-foreground">No upcoming deadlines.</p>
              ) : (
                upcomingDeadlines.map((order) => (
                  <div key={order.id} className="flex items-center justify-between gap-3 py-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{order.orderNumber}</span>
                      <span className="text-sm text-muted-foreground">{order.client}</span>
                      <OrderStageBadge stage={order.stage} />
                    </div>
                    <span className="text-sm text-muted-foreground">{order.dueDate}</span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        ) : (
          <BudgetRequestsCard requests={mockBudgetRequests} />
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Production</h2>
        <ProductionBoard title="Single" segment="single" orders={orders} />
        <ProductionBoard title="Recurrent" segment="recurrent" orders={orders} />
      </div>
    </div>
  );
}
