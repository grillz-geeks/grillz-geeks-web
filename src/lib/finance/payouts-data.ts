/**
 * Leitura do status de pagamento de colaboradores ("Team payouts" no
 * Admin) — ver supabase/migrations/20261217020000_payments.sql e
 * payouts-actions.ts (quem grava). Mesmo padrão de fallback gracioso do
 * resto da plataforma: sem a tabela real ainda, cai no mock
 * (mockCollaboratorPayouts, hoje vazio — todo colaborador aparece como
 * "Pending" até ser pago de verdade).
 */
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { mockCollaboratorPayouts, type MockCollaboratorPayout } from "@/lib/mock/admin";

type PayoutRow = { collaborator_id: string; status: "pending" | "paid"; paid_at: string | null };

/** Mapa collaboratorId -> status de pagamento, pra todos os colaboradores de uma vez. */
export async function getPayouts(): Promise<Record<string, MockCollaboratorPayout>> {
  if (!isSupabaseConfigured()) return mockCollaboratorPayouts;

  const supabase = await createClient();
  const { data, error } = await supabase.from("payouts").select("collaborator_id, status, paid_at");
  if (error || !data) return mockCollaboratorPayouts;

  const result: Record<string, MockCollaboratorPayout> = {};
  for (const row of data as unknown as PayoutRow[]) {
    result[row.collaborator_id] = { status: row.status, paidAt: row.paid_at ?? undefined };
  }
  return result;
}

/** Status de pagamento de um único colaborador (ex: tela "My payouts" do employee). */
export async function getPayoutStatus(collaboratorId: string): Promise<MockCollaboratorPayout> {
  const payouts = await getPayouts();
  return payouts[collaboratorId] ?? { status: "pending" };
}
