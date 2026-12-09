import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCurrentUser } from "@/lib/auth/current-user";
import { mockOrders, type MockOrder } from "@/lib/mock/admin";

export const metadata = { title: "Project history" };

function OrdersTable({ orders }: { orders: MockOrder[] }) {
  if (orders.length === 0) {
    return <p className="p-4 text-sm text-muted-foreground">Nothing here yet.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>#</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Project</TableHead>
          <TableHead>Items</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="text-muted-foreground">{order.orderNumber}</TableCell>
            <TableCell className="font-medium">{order.client}</TableCell>
            <TableCell>{order.project}</TableCell>
            <TableCell className="text-muted-foreground">{order.items.length}</TableCell>
            <TableCell className="text-right">
              <Link
                href={`/admin/production/${order.id}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                View details
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default async function AdminProjectsPage() {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") redirect("/admin");

  const delivered = mockOrders.filter((order) => order.stage === "delivered");
  const archived = mockOrders.filter((order) => order.stage === "archived");

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Project history</h1>
        <p className="text-muted-foreground">
          Every order that has left production, delivered or archived.
        </p>
      </div>

      <Tabs defaultValue="delivered">
        <TabsList>
          <TabsTrigger value="delivered">Delivered ({delivered.length})</TabsTrigger>
          <TabsTrigger value="archived">Archived ({archived.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="delivered">
          <Card className="p-0">
            <CardContent className="p-0">
              <OrdersTable orders={delivered} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="archived">
          <Card className="p-0">
            <CardContent className="p-0">
              <OrdersTable orders={archived} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
