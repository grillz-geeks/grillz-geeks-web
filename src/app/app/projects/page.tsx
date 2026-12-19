import { CaretRight, FolderOpen } from "@phosphor-icons/react/dist/ssr";
import { ClickableRow } from "@/components/admin/clickable-row";
import { ProjectStatusBadge } from "@/components/client-area/project-status-badge";
import { Badge } from "@/components/platform/badge";
import { BoardEmptyOverlay } from "@/components/platform/board-empty-overlay";
import { getCurrentUser } from "@/lib/auth/current-user";
import { fallbackCompanySettings, getCompanySettings, type ProcessStageRow } from "@/lib/company/company-data";
import { displayNameFromEmail } from "@/lib/display-name";
import { ORDER_STAGES, type MockOrder } from "@/lib/mock/admin";
import { mockProjects } from "@/lib/mock/projects";
import { getOrders } from "@/lib/orders/orders-data";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata = { title: "My projects" };

const NON_TERMINAL_STAGES = ORDER_STAGES.filter((s) => s.value !== "delivered" && s.value !== "archived");

/** Última etapa visível (não-interna) em que o pedido já esteve — ver nota em clientColumnFor. */
function clientColumnFor(order: MockOrder, rows: ProcessStageRow[]): string {
  if (order.stage === "delivered" || order.stage === "archived") return "done";
  const idx = rows.findIndex((r) => r.id === order.stage);
  if (idx === -1) return rows.find((r) => !r.internal)?.id ?? order.stage;
  for (let i = idx; i >= 0; i--) {
    if (!rows[i].internal) return rows[i].id;
  }
  return rows.find((r) => !r.internal)?.id ?? order.stage;
}

function daysInStageText(order: MockOrder): string {
  const lastDate = order.timeline.length > 0 ? order.timeline[order.timeline.length - 1].date : order.receivedAt;
  const days = Math.max(0, Math.floor((Date.now() - new Date(lastDate).getTime()) / 86_400_000));
  if (days === 0) return "Updated today";
  return `${days} day${days === 1 ? "" : "s"} in this stage`;
}

/**
 * My projects — markup e classes literais do artefato Área do cliente
 * atualizado (.hero / .bento / .sec-head / .gg-table), ver
 * src/app/app/client-theme.css. O CSS final do artefato esconde a
 * faixa de destaque, o selo "[ Client area ]" e os botões do .hero
 * (display:none!important) — só o título "Hey, {nome}" e a data
 * ficam visíveis, por isso não renderizamos esse markup morto aqui
 * (mesmo padrão do Dashboard admin, ver src/app/admin/page.tsx).
 *
 * O quadro "Where your projects are" (.pb-sec) usa as MESMAS etapas
 * do quadro de produção do Admin/Employee (ORDER_STAGES), com o SLA e
 * a flag "internal step" configurados em Company → Process (aba
 * Single) — uma etapa marcada como interna não vira coluna aqui; o
 * pedido fica "congelado" na última etapa visível até avançar pra uma
 * etapa não-interna seguinte (ver clientColumnFor). Delivered/Archived
 * viram uma única coluna "Done".
 */
export default async function ClientProjectsPage() {
  const currentUser = await getCurrentUser();
  const firstName = displayNameFromEmail(currentUser?.email ?? "").split(" ")[0];

  const past = mockProjects.filter((project) => project.status === "delivered" || project.status === "archived");

  const settings = isSupabaseConfigured()
    ? await getCompanySettings(await createClient(), NON_TERMINAL_STAGES)
    : fallbackCompanySettings(NON_TERMINAL_STAGES);
  const processRows = settings.processSingle;
  const visibleRows = processRows.filter((r) => !r.internal);
  const columns: ProcessStageRow[] = [...visibleRows, { id: "done", label: "Done", sla: "" }];

  const orders = await getOrders();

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

      <section className="pb-sec">
        <div className="sec-head">
          <span className="eyebrow">[ Process ]</span>
          <h2 className="sec-title">Where your projects are</h2>
          <p className="text-sm muted" style={{ marginTop: 4 }}>
            Follow each project through the process and see the time left until it moves on
          </p>
        </div>
        {orders.length > 0 ? (
          <div className="pb-grid" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
            {columns.map((stage) => {
              const cards = orders.filter((order) => clientColumnFor(order, processRows) === stage.id);
              return (
                <div className="pb-col" key={stage.id}>
                  <div className="pb-head">
                    <b>{stage.label}</b>
                    <small>{stage.sla || "—"}</small>
                    <Badge>{cards.length}</Badge>
                  </div>
                  {cards.length > 0 &&
                    cards.map((order) => (
                      <div className="pb-card" key={order.id}>
                        <p>{order.project}</p>
                        <em>{daysInStageText(order)}</em>
                      </div>
                    ))}
                </div>
              );
            })}
          </div>
        ) : (
          <BoardEmptyOverlay
            icon={FolderOpen}
            title="No projects yet"
            description="Once you start a project, it shows up here moving through each stage"
          >
            <div className="pb-grid" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
              {columns.map((stage) => (
                <div className="pb-col" key={stage.id}>
                  <div className="pb-head">
                    <b>{stage.label}</b>
                    <small>{stage.sla || "—"}</small>
                    <Badge>0</Badge>
                  </div>
                </div>
              ))}
            </div>
          </BoardEmptyOverlay>
        )}
      </section>

      {past.length > 0 && (
        <>
          <div className="sec-head" style={{ margin: "6px 0 0" }}>
            <span className="eyebrow">[ Projects ]</span>
            <h2 className="sec-title">Past projects</h2>
            <p className="text-sm muted" style={{ marginTop: 4 }}>
              Projects that have already been completed
            </p>
          </div>

          <div className="card p0">
            <table className="gg-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Completed on</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {past.map((project) => (
                  <ClickableRow key={project.id} href={`/app/projects/${project.id}`}>
                    <td style={{ fontWeight: 600 }}>{project.name}</td>
                    <td>
                      <ProjectStatusBadge status={project.status} />
                    </td>
                    <td className="muted">{project.updatedAt}</td>
                    <td style={{ textAlign: "right" }}>
                      <CaretRight className="icon muted" />
                    </td>
                  </ClickableRow>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
