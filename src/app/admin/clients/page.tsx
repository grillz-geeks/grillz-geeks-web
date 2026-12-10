import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SegmentBadge } from "@/components/admin/segment-badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCurrentUser } from "@/lib/auth/current-user";
import { clientStats, mockClients } from "@/lib/mock/admin";

export const metadata = { title: "Clients" };

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

export default async function AdminClientsPage() {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") redirect("/admin");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-(--navy-ink)">Clients</h1>
        <p className="text-sm text-muted-foreground">
          Everyone who has requested a budget or placed an order.
        </p>
      </div>

      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-mono-platform text-[11px] tracking-wide uppercase">Client</TableHead>
              <TableHead className="font-mono-platform text-[11px] tracking-wide uppercase">Segment</TableHead>
              <TableHead className="font-mono-platform text-[11px] tracking-wide uppercase">Orders</TableHead>
              <TableHead className="font-mono-platform text-[11px] tracking-wide uppercase">Total spent</TableHead>
              <TableHead className="font-mono-platform text-[11px] tracking-wide uppercase">Last activity</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockClients.map((client) => {
              const stats = clientStats(client);
              return (
                <TableRow key={client.id} className="cursor-pointer">
                  <TableCell>
                    <Link href={`/admin/clients/${client.id}`} className="block font-medium">
                      {client.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <SegmentBadge segment={client.segment} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{stats.totalOrders}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatCurrency(stats.totalSpent)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{stats.lastActivity}</TableCell>
                  <TableCell className="text-right">
                    <CaretRight className="size-4 text-muted-foreground" />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
