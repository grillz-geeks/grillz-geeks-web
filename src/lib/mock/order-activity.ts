/**
 * Feed de atividade do pedido — porte de `seedAct` do artefato Admin
 * aprovado. Calculado a partir dos próprios dados do pedido (não é
 * persistido); novas entradas (comentário, pagamento, reatribuição) só
 * ficam na tela enquanto durar a sessão, como o resto da Área administrativa
 * nesta fase.
 */
import type { MockOrder } from "./admin";
import { getMockCollaborator } from "./admin";
import type { OrderDesign } from "./design-review";

export type ActivityType = "stage" | "assign" | "pay" | "design" | "comment" | "edit";

export type ActivityEntry = {
  type: ActivityType;
  text: string;
  actor: string;
  date: string;
  seq: number;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

export function seedActivity(order: MockOrder, design: OrderDesign | null): ActivityEntry[] {
  const entries: ActivityEntry[] = [{ type: "stage", text: "Request received", actor: order.client, date: order.receivedAt, seq: 1 }];

  order.timeline.forEach((event, i) => {
    entries.push({ type: "stage", text: event.label, actor: "Studio", date: event.date, seq: 2 + i });
  });

  if (order.collaboratorId) {
    const collaborator = getMockCollaborator(order.collaboratorId);
    if (collaborator) entries.push({ type: "assign", text: `Assigned to ${collaborator.name}`, actor: "Felipe Andrade", date: order.receivedAt, seq: 20 });
  }

  if (order.paymentStatus === "paid") {
    entries.push({ type: "pay", text: `Payment received · ${formatCurrency(order.paymentAmount)}`, actor: order.client, date: order.timeline[0]?.date ?? order.receivedAt, seq: 30 });
  }
  if (order.paymentStatus === "overdue") {
    entries.push({ type: "pay", text: `Payment overdue · ${formatCurrency(order.paymentAmount)}`, actor: "System", date: order.dueDate, seq: 31 });
  }

  if (design) {
    const designActor = order.collaboratorId ? getMockCollaborator(order.collaboratorId)?.name ?? "Studio" : "Studio";
    design.versions.forEach((version, i) => {
      entries.push({ type: "design", text: `Design ${version.id} uploaded · ${version.note}`, actor: designActor, date: version.date, seq: 40 + i });
    });
    design.pins.forEach((pin) => {
      entries.push({ type: "comment", text: `Comment on ${pin.ver}: "${pin.text}"`, actor: pin.author, date: pin.date ?? "2026-10-27", seq: 60 });
    });
  }

  return entries;
}

/** Chips de filtro do feed — porte de `FEED_TYPES`. */
export const ACTIVITY_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "stage", label: "Stages" },
  { value: "file", label: "Files" },
  { value: "comment", label: "Comments" },
  { value: "pay", label: "Payments" },
];

export function matchesActivityFilter(entry: ActivityEntry, filter: string) {
  if (filter === "all") return true;
  if (filter === entry.type) return true;
  if (filter === "stage" && entry.type === "assign") return true;
  if (filter === "file" && entry.type === "design") return true;
  return false;
}
