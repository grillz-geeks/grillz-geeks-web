"use server";

/**
 * Marca o pagamento de um colaborador como feito ("Pay via Stripe" em
 * /admin/finance). Ainda sem o Stripe de verdade (ver CLAUDE.md) — só
 * grava o resultado da simulação, igual payOrder em orders-actions.ts.
 * Usa a função `mark_payout_paid` (checa is_staff() por dentro) em vez
 * de .update() direto, mesmo padrão de segurança do resto da Fase 3.
 */
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function payCollaborator(collaboratorId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_payout_paid", { p_collaborator_id: collaboratorId });
  if (error) return { ok: false };

  revalidatePath("/admin/finance");
  return { ok: true };
}
