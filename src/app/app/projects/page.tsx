import { CaretRight, CreditCard, Folder } from "@phosphor-icons/react/dist/ssr";
import { ClickableRow } from "@/components/admin/clickable-row";
import { ProjectStatusBadge } from "@/components/client-area/project-status-badge";
import { BentoTile } from "@/components/platform/bento-tile";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { getCurrentUser } from "@/lib/auth/current-user";
import { displayNameFromEmail } from "@/lib/display-name";
import { mockPayments } from "@/lib/mock/payments";
import { mockProjects } from "@/lib/mock/projects";
import { PROCESS_STAGES, PROJECT_FLOW, slaText, timeLeftText } from "@/lib/mock/project-flow";
import { Badge } from "@/components/platform/badge";

export const metadata = { title: "My projects" };

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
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
 * O artefato não tem mais o quadro kanban de projetos em andamento
 * (CLAUDE.md ainda descreve a versão antiga) — em vez disso tem o
 * "Process board" abaixo (.pb-sec), uma coluna por etapa do processo.
 */
export default async function ClientProjectsPage() {
  const currentUser = await getCurrentUser();
  const firstName = displayNameFromEmail(currentUser?.email ?? "").split(" ")[0];

  const past = mockProjects.filter((project) => project.status === "delivered" || project.status === "archived");
  const awaitingApproval = mockProjects.filter((project) => project.status === "awaitingApproval").length;
  const inProduction = mockProjects.filter((project) => project.status === "inProduction").length;
  const dueTotal = mockPayments.filter((payment) => payment.status !== "paid").reduce((sum, payment) => sum + payment.amount, 0);
  const overdueCount = mockPayments.filter((payment) => payment.status === "overdue").length;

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

      <div className="bento">
        <BentoTile
          tone="navy"
          icon={CreditCard}
          label="Open balance"
          value={formatCurrency(dueTotal)}
          sub={overdueCount ? `${overdueCount} overdue payment${overdueCount === 1 ? "" : "s"}` : "All payments on time"}
        />
        <BentoTile tone="approve" icon={Folder} label="Awaiting approval" value={awaitingApproval} sub="Needs your review" />
        <BentoTile tone="plain" icon={Folder} label="In progress" value={inProduction} sub="On the bench" />
      </div>

      <section className="pb-sec">
        <div className="sec-head">
          <span className="eyebrow">[ Process ]</span>
          <h2 className="sec-title">Where your projects are</h2>
          <p className="text-sm muted" style={{ marginTop: 4 }}>
            Follow each project through the process and see the time left until it moves on.
          </p>
        </div>
        <div className="pb-grid">
          {PROCESS_STAGES.map((stage, stageIndex) => {
            const cards = mockProjects
              .map((project) => ({ project, flow: PROJECT_FLOW[project.id] }))
              .filter((x): x is { project: (typeof mockProjects)[number]; flow: NonNullable<(typeof PROJECT_FLOW)[string]> } => x.flow?.cur === stageIndex);
            return (
              <div className="pb-col" key={stage.key}>
                <div className="pb-head">
                  <b>{stage.label}</b>
                  <small>{slaText(stage)}</small>
                  <Badge>{cards.length}</Badge>
                </div>
                {cards.length === 0 ? (
                  <ListEmptyState icon={Folder} title="Nothing here." className="border-none p-2 gap-1" />
                ) : (
                  cards.map(({ project, flow }) => {
                    const left = timeLeftText(flow);
                    return (
                      <div className="pb-card" key={project.id}>
                        <p>{project.name}</p>
                        <em className={left.late ? "late" : ""}>{left.text}</em>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="sec-head" style={{ margin: "6px 0 0" }}>
        <span className="eyebrow">[ Projects ]</span>
        <h2 className="sec-title">Past projects</h2>
        <p className="text-sm muted" style={{ marginTop: 4 }}>
          Projects that have already been completed.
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
            {past.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: 0 }}>
                  <ListEmptyState icon={Folder} title="No completed projects yet." />
                </td>
              </tr>
            ) : (
              past.map((project) => (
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
