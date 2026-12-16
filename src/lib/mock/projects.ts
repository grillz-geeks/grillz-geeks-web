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

export const mockProjects: MockProject[] = [];

export function getMockProject(id: string) {
  return mockProjects.find((project) => project.id === id);
}
