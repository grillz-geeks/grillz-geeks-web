/**
 * Etapas do processo + progresso fictício por projeto — porte literal
 * de `CST`/`FLOW`/`leftText`/`slaText` do artefato Área do cliente
 * aprovado (seção "Where your projects are" de /app/projects). Os ids
 * usados aqui são os mesmos de mockProjects (ver src/lib/mock/projects.ts).
 */

export type ProcessStage = { key: string; label: string; sla: number };

export const PROCESS_STAGES: ProcessStage[] = [
  { key: "request", label: "Request", sla: 1 },
  { key: "model3d", label: "3D model", sla: 4 },
  { key: "approval", label: "Approval", sla: 2 },
  { key: "render", label: "Render", sla: 2 },
  { key: "adjustments", label: "Adjustments", sla: 2 },
  { key: "done", label: "Done", sla: 0 },
];

export type ProjectFlow = { cur: number; since: number };

export const PROJECT_FLOW: Record<string, ProjectFlow> = {
  "primeiro-contato": { cur: 0, since: 3 },
  "anel-infinity": { cur: 2, since: 1 },
  "loja-exemplo-colecao": { cur: 4, since: 1 },
  "grillz-aniversario": { cur: 5, since: 80 },
};

export function slaText(stage: ProcessStage): string {
  return stage.sla ? `SLA · ${stage.sla} business day${stage.sla === 1 ? "" : "s"}` : "—";
}

/** Dias úteis (sem sáb/dom) nos últimos `days` dias corridos, incluindo hoje. */
function businessDaysElapsed(days: number): number {
  let count = 0;
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const weekday = d.getDay();
    if (weekday !== 0 && weekday !== 6) count++;
  }
  return count;
}

export function timeLeftText(flow: ProjectFlow): { text: string; late: boolean } {
  if (flow.cur >= PROCESS_STAGES.length - 1) return { text: "Completed", late: false };
  const stage = PROCESS_STAGES[flow.cur];
  const left = stage.sla - businessDaysElapsed(flow.since);
  if (left > 0) return { text: `${left} business day${left === 1 ? "" : "s"} left`, late: false };
  if (left === 0) return { text: "Due today", late: false };
  return { text: `Taking ${-left} day${-left === 1 ? "" : "s"} longer than usual`, late: true };
}
