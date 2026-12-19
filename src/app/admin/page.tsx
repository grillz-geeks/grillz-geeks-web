import { Package } from "@phosphor-icons/react/dist/ssr";
import { redirect } from "next/navigation";
import { BudgetRequestsCard } from "@/components/admin/budget-requests-card";
import { MyTasksBoard } from "@/components/admin/my-tasks-board";
import { ProductionBoard } from "@/components/admin/production-board";
import { TeamWorkloadSection } from "@/components/admin/team-workload-section";
import { BentoTile } from "@/components/platform/bento-tile";
import { Icon3D } from "@/components/platform/icon3d";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getBudgetRequests } from "@/lib/orders/data";
import { getOrders } from "@/lib/orders/orders-data";
import { displayNameFromEmail } from "@/lib/display-name";
import {
  getMockCollaboratorByEmail,
  type MockOrder,
} from "@/lib/mock/admin";

export const metadata = { title: "Dashboard" };

function WarningIcon3D({ className }: { className?: string }) {
  return <Icon3D name="warning" className={className} size={24} />;
}
function CubeIcon3D({ className }: { className?: string }) {
  return <Icon3D name="cube" className={className} size={24} />;
}
function HistoryIcon3D({ className }: { className?: string }) {
  return <Icon3D name="history" className={className} size={24} />;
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
  const allOrders = await getOrders();
  const orders = isEmployee
    ? allOrders.filter((order) => order.collaboratorId === collaborator?.id)
    : allOrders;
  const firstName = (collaborator?.name ?? displayNameFromEmail(currentUser.email)).split(" ")[0];

  const inProduction = orders.filter(
    (order) => order.stage !== "newRequest" && order.stage !== "delivered" && order.stage !== "archived",
  ).length;
  const awaitingApproval = orders.filter((order) => order.stage === "awaitingApproval").length;
  const overdue = orders.filter((order) => order.paymentStatus === "overdue").length;
  const avgTurnaround = averageTurnaroundDays(orders);
  const budgetRequests = isEmployee ? [] : await getBudgetRequests();

  const heroDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (isEmployee) {
    return (
      <>
        <section className="hero">
          <h1>
            Hey, <span>{firstName}</span>
          </h1>
          <span className="hero-date">{heroDate}</span>
        </section>
        {collaborator ? (
          <MyTasksBoard collaborator={collaborator} orders={orders} />
        ) : (
          <ListEmptyState icon={Package} title="No orders assigned to your account yet." />
        )}
      </>
    );
  }

  return (
    <>
      <section className="hero">
        <h1>
          Hey, <span>{firstName}</span>
        </h1>
        <span className="hero-date">{heroDate}</span>
      </section>

      <div className="bento b5">
        <BentoTile tone="approve" icon={WarningIcon3D} icon3d label="Awaiting approval" value={awaitingApproval} sub="Clients reviewing designs" />
        <BudgetRequestsCard requests={budgetRequests} />
        <BentoTile tone="late" icon={WarningIcon3D} icon3d label="Overdue payments" value={overdue} sub="Needs follow-up" />
        <BentoTile tone="plain" icon={CubeIcon3D} icon3d label="In production" value={inProduction} sub="Orders on the bench" />
        <BentoTile
          tone="plain"
          icon={HistoryIcon3D}
          icon3d
          label="Avg. turnaround"
          value={avgTurnaround === null ? "—" : `${avgTurnaround}d`}
          sub="Request to delivery"
        />
      </div>

      <div className="dash-grid solo">
        <div className="dash-main">
          <ProductionBoard orders={orders} />
        </div>
      </div>

      <TeamWorkloadSection orders={allOrders} />
    </>
  );
}
