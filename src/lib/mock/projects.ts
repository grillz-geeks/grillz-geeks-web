/**
 * Dados fictícios, só para dar vida às telas da Área do cliente antes
 * de existir conteúdo e integração de verdade com o banco de dados.
 * Nada aqui é real — substituir quando a Área do cliente for ligada
 * ao Supabase.
 */

export type ProjectStatus =
  | "pending"
  | "awaitingApproval"
  | "inProduction"
  | "delivered"
  | "archived";

export type ApprovalStatus = "pending" | "approved" | "changesRequested";

export type DocumentStatus = "available" | "pendingDeletion";

export type MockProject = {
  id: string;
  name: string;
  status: ProjectStatus;
  updatedAt: string;
  briefing: string;
  timeline: { date: string; label: string }[];
  approvals: { id: string; arch: string; label: string; status: ApprovalStatus }[];
  documents: { id: string; name: string; status: DocumentStatus }[];
};

export const mockProjects: MockProject[] = [
  {
    id: "anel-infinity",
    name: "Infinity grillz — top & bottom",
    status: "awaitingApproval",
    updatedAt: "2026-10-28",
    briefing:
      "Full grillz (top & bottom) in silver with a mirror finish, minimalist style.",
    timeline: [
      { date: "2026-10-18", label: "Briefing received" },
      { date: "2026-10-22", label: "First sketch sent" },
      { date: "2026-10-28", label: "Awaiting design approval" },
    ],
    approvals: [
      { id: "1", arch: "Top arch", label: "Approve design sent on 10/28", status: "pending" },
      { id: "2", arch: "Bottom arch", label: "Approve design sent on 10/28", status: "pending" },
    ],
    documents: [{ id: "1", name: "sketch-v1.pdf", status: "available" }],
  },
  {
    id: "loja-exemplo-colecao",
    name: "Example Store — capsule collection",
    status: "inProduction",
    updatedAt: "2026-10-25",
    briefing: "6-piece collection for a brand launch, 18k gold.",
    timeline: [
      { date: "2026-09-30", label: "Budget approved" },
      { date: "2026-10-10", label: "Production started" },
      { date: "2026-10-25", label: "In production — finishing stage" },
    ],
    approvals: [],
    documents: [{ id: "1", name: "collection-briefing.pdf", status: "available" }],
  },
  {
    id: "grillz-aniversario",
    name: "Birthday grillz",
    status: "delivered",
    updatedAt: "2026-09-12",
    briefing: "Single piece in rose gold with a center stone.",
    timeline: [
      { date: "2026-08-01", label: "Budget approved" },
      { date: "2026-08-20", label: "Production completed" },
      { date: "2026-09-12", label: "Delivered" },
    ],
    approvals: [],
    documents: [
      { id: "1", name: "final-photo.jpg", status: "available" },
      { id: "2", name: "invoice.pdf", status: "available" },
    ],
  },
  {
    id: "primeiro-contato",
    name: "First contact — style to be defined",
    status: "pending",
    updatedAt: "2026-10-30",
    briefing: "No briefing defined yet, client sent only loose references.",
    timeline: [{ date: "2026-10-30", label: "Request received" }],
    approvals: [],
    documents: [],
  },
];

export function getMockProject(id: string) {
  return mockProjects.find((project) => project.id === id);
}
