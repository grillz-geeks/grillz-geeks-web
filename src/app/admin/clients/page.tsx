import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import { redirect } from "next/navigation";
import { ClickableRow } from "@/components/admin/clickable-row";
import { NewProjectPanel } from "@/components/admin/new-project-panel";
import { SegmentBadge } from "@/components/admin/segment-badge";
import { getCurrentUser } from "@/lib/auth/current-user";
import { clientStats, mockClients } from "@/lib/mock/admin";

export const metadata = { title: "Clients" };

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

/**
 * Clients — markup e classes literais do artefato Admin aprovado
 * (.gg-table, ver src/app/admin/admin-theme.css).
 */
export default async function AdminClientsPage() {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") redirect("/admin");

  return (
    <>
      <NewProjectPanel clients={mockClients.map((client) => ({ id: client.id, name: client.name }))} />

      <div className="card p0">
        <table className="gg-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Segment</th>
              <th>Orders</th>
              <th>Total spent</th>
              <th>Last activity</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {mockClients.length === 0 ? (
              <tr>
                <td colSpan={6} className="muted" style={{ padding: 20 }}>
                  No clients yet.
                </td>
              </tr>
            ) : (
              mockClients.map((client) => {
                const stats = clientStats(client);
                return (
                  <ClickableRow key={client.id} href={`/admin/clients/${client.id}`}>
                    <td style={{ fontWeight: 600 }}>{client.name}</td>
                    <td>
                      <SegmentBadge segment={client.segment} />
                    </td>
                    <td className="muted">{stats.totalOrders}</td>
                    <td className="muted">{formatCurrency(stats.totalSpent)}</td>
                    <td className="muted">{stats.lastActivity}</td>
                    <td style={{ textAlign: "right" }}>
                      <CaretRight className="icon muted" />
                    </td>
                  </ClickableRow>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
