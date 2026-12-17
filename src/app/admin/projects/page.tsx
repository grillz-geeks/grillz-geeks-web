import { redirect } from "next/navigation";
import { ProjectHistoryTabs } from "@/components/admin/project-history-tabs";
import { getCurrentUser } from "@/lib/auth/current-user";
import { mockOrders } from "@/lib/mock/admin";

export const metadata = { title: "Project history" };

/**
 * Project history — markup e classes literais do artefato Admin aprovado
 * (.page-title / .tabs-list / .gg-table, ver admin-theme.css).
 */
export default async function AdminProjectsPage() {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") redirect("/admin");

  const delivered = mockOrders.filter((order) => order.stage === "delivered");
  const archived = mockOrders.filter((order) => order.stage === "archived");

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
