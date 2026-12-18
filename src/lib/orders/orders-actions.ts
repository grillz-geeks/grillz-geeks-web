"use server";

/**
 * Ações reais do pedido na Área administrativa (Fase 2): aceitar um
 * orçamento recebido (vira pedido de produção de verdade), mudar etapa,
 * e atribuir colaborador + %. Server Actions (nunca client-side) pelo
 * mesmo motivo de src/lib/auth/actions.ts: o Supabase deste projeto
 * bloqueia chamada de auth/escrita feita direto do navegador.
 *
 * Sem Supabase configurado, ou tabelas ainda não migradas, essas ações
 * não falham — só não persistem nada de verdade (mesma regra do resto
 * da plataforma nesta fase); a tela continua funcionando com o estado
 * local otimista que já existia antes desta fase.
 */
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { notify } from "@/lib/notifications/notifications-actions";
import type { BudgetPiece, OrderStage } from "@/lib/mock/admin";

type BudgetRequestRow = {
  id: string;
  client_id: string | null;
  company_name: string | null;
  contact_name: string | null;
  contact_email: string;
  summary: string;
  estimated_value: number | null;
  segment: "single" | "recurrent";
  design_data: { pieces?: BudgetPiece[] } | null;
  status: "pending" | "approved" | "rejected";
};

function itemsFromPieces(pieces: BudgetPiece[] | undefined) {
  if (!pieces?.length) return [];
  return pieces.map((piece, index) => ({
    id: `piece-${index}`,
    label: `${piece.side === "top" ? "Top" : "Bottom"} ${piece.teeth} — ${piece.metal}${piece.stones ? ", stones" : ""}`,
  }));
}

/** Aceitar um orçamento recebido: cria o pedido de produção real e marca o orçamento como aprovado. */
export async function approveBudgetRequest(requestId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };

  const supabase = await createClient();
  const { data: request, error: fetchError } = await supabase
    .from("budget_requests")
    .select("id, client_id, company_name, contact_name, contact_email, summary, estimated_value, segment, design_data, status")
    .eq("id", requestId)
    .maybeSingle();

  if (fetchError || !request) return { ok: false };
  const row = request as unknown as BudgetRequestRow;
  if (row.status !== "pending") return { ok: false };

  const today = new Date().toISOString().slice(0, 10);
  const dueDate = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);

  const { data: inserted, error: insertError } = await supabase
    .from("orders")
    .insert({
      budget_request_id: row.id,
      client_id: row.client_id,
      client_name: row.company_name || row.contact_name || row.contact_email,
      project: row.summary,
      stage: "newRequest" satisfies OrderStage,
      payment_status: "pending",
      payment_amount: row.estimated_value ?? 0,
      received_at: today,
      due_date: dueDate,
      segment: row.segment,
      items: itemsFromPieces(row.design_data?.pieces),
      timeline: [{ date: today, label: "Request approved" }],
    })
    .select("id")
    .single();

  if (insertError) return { ok: false };

  const { data: updatedRequest, error: updateError } = await supabase
    .from("budget_requests")
    .update({ status: "approved" })
    .eq("id", row.id)
    .select("id");
  if (updateError || !updatedRequest?.length) return { ok: false };

  if (row.client_id) {
    await notify({
      recipientId: row.client_id,
      kind: "approval",
      title: "Your order was approved",
      body: `${row.summary} is now in production.`,
      href: inserted?.id ? `/app/projects/${inserted.id}` : undefined,
    });
  }

  revalidatePath("/admin");
  return { ok: true };
}

/** Rejeitar um orçamento recebido — não vira pedido. */
export async function rejectBudgetRequest(requestId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("budget_requests")
    .update({ status: "rejected" })
    .eq("id", requestId)
    .eq("status", "pending")
    .select("id");
  if (error || !data?.length) return { ok: false };

  revalidatePath("/admin");
  return { ok: true };
}

/** Muda a etapa do pedido (menu "Actions" do detalhe, ou "Request revision"/"Approve" no fluxo). */
export async function updateOrderStage(orderId: string, stage: OrderStage): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };

  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("timeline, client_id, project")
    .eq("id", orderId)
    .maybeSingle();
  const timeline = Array.isArray(order?.timeline) ? order.timeline : [];
  const label =
    stage === "needsRevision"
      ? "Revision requested"
      : stage === "delivered"
        ? "Marked as delivered"
        : `Stage updated to ${stage}`;

  const { data, error } = await supabase
    .from("orders")
    .update({ stage, timeline: [...timeline, { date: new Date().toISOString().slice(0, 10), label }] })
    .eq("id", orderId)
    .select("id");

  if (error || !data?.length) return { ok: false };

  if (order?.client_id && (stage === "needsRevision" || stage === "delivered")) {
    await notify({
      recipientId: order.client_id,
      kind: stage === "needsRevision" ? "edit" : "done",
      title: stage === "needsRevision" ? "Revision requested" : "Order delivered",
      body: `${order.project} — ${label.toLowerCase()}.`,
      href: `/app/projects/${orderId}`,
    });
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/production/${orderId}`);
  return { ok: true };
}

/** Atribui (ou remove) o colaborador e a % de comissão de um pedido. */
export async function assignOrderCollaborator(
  orderId: string,
  collaboratorId: string | null,
  percentage: number | null,
): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({ collaborator_id: collaboratorId, collaborator_percentage: percentage })
    .eq("id", orderId)
    .select("id");

  if (error || !data?.length) return { ok: false };

  revalidatePath(`/admin/production/${orderId}`);
  revalidatePath("/admin");
  return { ok: true };
}

/**
 * Marca um pedido como pago (botão "Pay" da Área do cliente, ou pago
 * manualmente pela equipe). Usa a função `mark_order_paid` (Supabase) em
 * vez de um .update() direto: ela deixa o próprio cliente (dono do
 * pedido) chamar essa ação sem abrir uma política de UPDATE geral pra
 * ele, que deixaria mudar qualquer campo do pedido pela API.
 */
export async function payOrder(orderId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_order_paid", { order_id: orderId });
  if (error) return { ok: false };

  revalidatePath("/app/payments");
  revalidatePath(`/admin/production/${orderId}`);
  revalidatePath("/admin/finance");
  return { ok: true };
}
