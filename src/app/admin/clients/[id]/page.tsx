import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { OrderStageBadge } from "@/components/admin/order-stage-badge";
import { SegmentBadge } from "@/components/admin/segment-badge";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCurrentUser } from "@/lib/auth/current-user";
import { clientStats, getMockClient, ordersForClient } from "@/lib/mock/admin";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") redirect("/admin");

  const { id } = await params;
  const client = getMockClient(id);
  if (!client) notFound();

  const orders = ordersForClient(client.name);
  const stats = clientStats(client);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl text-(--navy-ink)">{client.name}</h1>
        <SegmentBadge segment={client.segment} />
      </div>

      <Tabs defaultValue="data">
        <TabsList>
          <TabsTrigger value="data">Data</TabsTrigger>
          <TabsTrigger value="orders">Projects &amp; Orders</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="data" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>{client.email}</p>
              <p className="text-muted-foreground">{client.phone}</p>
              <p className="text-muted-foreground">First contact on {client.firstContact}</p>
              {client.notes && <p className="pt-2">{client.notes}</p>}
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardHeader className="pt-4">
              <CardTitle className="text-base">Conversion summary</CardTitle>
            </CardHeader>
            <CardContent className="pb-4 text-sm text-muted-foreground">
              Since first contact, {stats.totalOrders} order(s) and {formatCurrency(stats.totalSpent)}{" "}
              in completed payments.
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-3">
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            orders.map((order) => (
              <Link key={order.id} href={`/admin/production/${order.id}`}>
                <Card className="p-0 transition-colors hover:bg-muted/50">
                  <CardContent className="flex flex-wrap items-center justify-between gap-2 p-3">
                    <div>
                      <p className="text-sm font-medium">
                        {order.orderNumber} — {order.project}
                      </p>
                      <p className="text-xs text-muted-foreground">{order.receivedAt}</p>
                    </div>
                    <OrderStageBadge stage={order.stage} />
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </TabsContent>

        <TabsContent value="payments">
          <Card className="p-0">
            <CardContent className="divide-y p-0">
              {orders.map((order) => (
                <div key={order.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                  <span>{order.orderNumber}</span>
                  <span className="text-muted-foreground">{formatCurrency(order.paymentAmount)}</span>
                  <OrderPaymentStatusBadge status={order.paymentStatus} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
