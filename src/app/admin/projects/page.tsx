import { redirect } from "next/navigation";
import { ProjectHistoryTabs } from "@/components/admin/project-history-tabs";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getOrders } from "@/lib/orders/orders-data";

export const metadata = { title: "Project history" };

/**
 * Project history — markup e classes literais do artefato Admin aprovado
 * (.page-title / .tabs-list / .gg-table, ver admin-theme.css).
 *
 * Lê pedidos reais via getOrders() (PLAT-002 do QA) — antes lia
 * mockOrders direto e não acompanhava pedidos reais entregues/arquivados.
 */
export default async function AdminProjectsPage() {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") redirect("/admin");

  const allOrders = await getOrders();
  const delivered = allOrders.filter((order) => order.stage === "delivered");
  const archived = allOrders.filter((order) => order.stage === "archived");

  return (
    <>
      <div>
        <h1 className="page-title">Project history</h1>
        <p className="muted">Every order that has left production, delivered or archived.</p>
      </div>

      <ProjectHistoryTabs delivered={delivered} archived={archived} />
    </>
  );
}
