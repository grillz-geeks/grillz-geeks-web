import { Clock, Package, Warning } from "@phosphor-icons/react/dist/ssr";
import { redirect } from "next/navigation";
import { BudgetRequestsCard } from "@/components/admin/budget-requests-card";
import { OrderStageBadge } from "@/components/admin/order-stage-badge";
import { ProductionBoard } from "@/components/admin/production-board";
import { BentoTile } from "@/components/platform/bento-tile";
import { getCurrentUser } from "@/lib/auth/current-user";
import {
  getMockCollaboratorByEmail,
  mockBudgetRequests,
  mockOrders,
  type MockOrder,
} from "@/lib/mock/admin";

export const metadata = { title: "Dashboard" };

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

/**
 * Dashboard — markup e classes literais do artefato Admin aprovado
 * (.hero / .bento / .board-block, ver src/app/admin/admin-theme.css).
 *
 * O CSS final do artefato esconde a faixa de destaque, o selo "Studio"
 * e os botões do .hero (display:none!important) — só o título "Hey,
 * {nome}" e a data ficam visíveis, por isso não renderizamos esse
 * markup morto aqui.
 *
 * O quadro de produção também mudou: o artefato tem UM quadro só (com
 * os cartões coloridos por segmento + legenda), não dois quadros
 * separados Single/Recurrent como o CLAUDE.md descrevia antes — avisar
 * a Thais dessa mudança.
 */
export default async function AdminDashboardPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");

  const isEmployee = currentUser.role === "employee";
  const collaborator = isEmployee ? getMockCollaboratorByEmail(currentUser.email) : null;
  const orders = isEmployee
    ? mockOrders.filter((order) => order.collaboratorId === collaborator?.id)
    : mockOrders;
  const firstName = (collaborator?.name ?? "Felipe").split(" ")[0];

  const inProduction = orders.filter(
    (order) => order.stage !== "newRequest" && order.stage !== "delivered" && order.stage !== "archived",
  ).length;
  const awaitingApproval = orders.filter((order) => order.stage === "awaitingApproval").length;
  const overdue = orders.filter((order) => order.paymentStatus === "overdue").length;
  const avgTurnaround = averageTurnaroundDays(orders);

  const upcomingDeadlines = orders
    .filter((order) => order.stage !== "delivered" && order.stage !== "archived" && order.dueDate !== "—")
    .slice()
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const heroDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      <section className="hero">
        <h1>
          Hey, <span>{firstName}</span>
        </h1>
        <span className="hero-date">{heroDate}</span>
      </section>

      <div className={isEmployee ? "bento" : "bento b5"}>
        <BentoTile tone="approve" icon={Warning} label="Awaiting approval" value={awaitingApproval} sub="Clients reviewing designs" />
        {isEmployee ? null : <BudgetRequestsCard requests={mockBudgetRequests} />}
        <BentoTile tone="late" icon={Warning} label="Overdue payments" value={overdue} sub="Needs follow-up" />
        <BentoTile tone="plain" icon={Package} label="In production" value={inProduction} sub="Orders on the bench" />
        <BentoTile
          tone="plain"
          icon={Clock}
          label="Avg. turnaround"
          value={avgTurnaround === null ? "—" : `${avgTurnaround}d`}
          sub="Request to delivery"
        />
      </div>

      <div className={isEmployee ? "dash-grid" : "dash-grid solo"}>
        <div className="dash-main">
          <ProductionBoard orders={orders} />
        </div>
        {isEmployee ? (
          <aside className="dash-rail">
            <div className="card">
              <p className="card-title">Your next deadlines</p>
              {upcomingDeadlines.length === 0 ? (
                <p className="text-sm muted">No upcoming deadlines.</p>
              ) : (
                <ul className="divide-y">
                  {upcomingDeadlines.map((order) => (
                    <li
                      key={order.id}
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "8px 0" }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontWeight: 600 }}>{order.orderNumber}</span>
                        <span className="muted">{order.client}</span>
                        <OrderStageBadge stage={order.stage} />
                      </div>
                      <span className="text-sm muted">{order.dueDate}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        ) : null}
      </div>
    </>
  );
}
