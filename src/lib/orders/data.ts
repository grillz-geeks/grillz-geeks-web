/**
 * Leitura dos pedidos/orçamentos recebidos pro Dashboard do Admin
 * (fila "Budget requests") — ver supabase/migrations/20261217000000_budget_requests.sql
 * e src/lib/orders/actions.ts (quem grava).
 *
 * Enquanto o Supabase não estiver configurado, ou a migration ainda não
 * tiver rodado no projeto real, continua mostrando só o registro de
 * teste fictício (`mockBudgetRequests`) — mesmo padrão de fallback
 * gracioso do resto da plataforma. Assim que existir pelo menos 1
 * solicitação real no banco, o registro de teste some da lista.
 */
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { mockBudgetRequests, type BudgetPiece, type MockBudgetRequest } from "@/lib/mock/admin";

type BudgetRequestRow = {
  id: string;
  company_name: string | null;
  contact_name: string | null;
  contact_email: string;
  summary: string;
  estimated_value: number | null;
  created_at: string;
  status: "pending" | "approved" | "rejected";
  design_data: { pieces?: BudgetPiece[] } | null;
};

function toMockShape(row: BudgetRequestRow): MockBudgetRequest {
  return {
    id: row.id,
    client: row.company_name || row.contact_name || row.contact_email,
    summary: row.summary,
    value: row.estimated_value ?? 0,
    receivedAt: row.created_at.slice(0, 10),
    source: "site",
    status: row.status,
    pieces: row.design_data?.pieces,
  };
}

export async function getBudgetRequests(): Promise<MockBudgetRequest[]> {
  if (!isSupabaseConfigured()) {
    return mockBudgetRequests;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("budget_requests")
    .select("id, company_name, contact_name, contact_email, summary, estimated_value, created_at, status, design_data")
    .order("created_at", { ascending: false });

  if (error || !data) {
    return mockBudgetRequests;
  }

  if (data.length === 0) {
    return mockBudgetRequests;
  }

  return data.map((row) => toMockShape(row as unknown as BudgetRequestRow));
}
