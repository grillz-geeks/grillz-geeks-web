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
    id: "test-order",
    name: "Test Order",
    status: "inProduction",
    updatedAt: "2026-12-15",
    briefing: "10 top teeth, plain caps, yellow gold.",
    timeline: [
      { date: "2026-12-14", label: "Request received" },
      { date: "2026-12-15", label: "3D model in progress" },
    ],
    approvals: [{ id: "test-approval-1", arch: "Top", label: "Top arch design", status: "pending" }],
    documents: [{ id: "test-document-1", name: "Design preview.pdf", status: "available" }],
  },
];

export function getMockProject(id: string) {
  return mockProjects.find((project) => project.id === id);
}
