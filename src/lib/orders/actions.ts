"use server";

/**
 * Envio de pedido (fluxo "New order", tela "confirm" em new-order-flow.tsx)
 * — tanto da Área do cliente logada (`/app/projects/new`) quanto do site
 * público sem login (`/custom-grillz`). Roda no servidor (não no
 * navegador) seguindo o mesmo padrão de src/lib/auth/actions.ts, pelo
 * mesmo motivo: o Supabase deste projeto bloqueia chamadas feitas direto
 * do navegador.
 *
 * Grava em `public.budget_requests` (ver
 * supabase/migrations/20261217000000_budget_requests.sql) — fica
 * pendente na fila "Budget requests" do Dashboard do Admin. Se o
 * Supabase não estiver configurado, ou a tabela ainda não existir
 * (migration não rodada), não falha: só não grava nada de verdade, igual
 * o resto dos formulários desta plataforma nesta fase.
 *
 * Nota de segurança (achado LOW-003 do QA): esta ação ainda não tem
 * limite de quantas vezes pode ser chamada seguidas (rate limit). Pra um
 * formulário público sem login, isso é aceitável nesta fase, mas antes
 * de tráfego real alto vale adicionar um limite (ex: Vercel Firewall
 * rate limiting, ou um rate limit simples via Supabase/Upstash).
 */
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { archMetalFrom } from "@/components/client-area/new-order-flow";
import { volumeDiscount, type BatchProject, type NewOrderState } from "@/lib/ggx/new-order-state";
import type { BudgetPiece } from "@/lib/mock/admin";

export type BusinessIdentity = { companyName: string; contactName: string; email: string };

function summaryFor(batch: BatchProject[]): string {
  if (batch.length === 1) {
    const p = batch[0];
    return p.spec || `${p.name} — ${p.teeth || "?"} teeth, ${p.metal ?? "metal tbd"}.`;
  }
  return `${batch.length} projects, ${batch.reduce((sum, p) => sum + p.teeth, 0)} teeth total.`;
}

function estimatedValueFor(batch: BatchProject[]): number | null {
  const withEstimate = batch.filter((p) => p.est && !p.est.custom);
  if (withEstimate.length === 0) return null;
  const discount = volumeDiscount({ batch } as NewOrderState);
  const subtotal = withEstimate.reduce((sum, p) => sum + (p.est?.lo ?? 0), 0);
  return Math.round(subtotal * (1 - discount));
}

function piecesFor(batch: BatchProject[]): BudgetPiece[] {
  const pieces: BudgetPiece[] = [];
  for (const p of batch) {
    if (!p.art) continue;
    if (p.art.top.length) pieces.push({ side: "top", teeth: p.art.top.length, metal: archMetalFrom(p.art.metal), stones: p.art.stones });
    if (p.art.bot.length) pieces.push({ side: "bottom", teeth: p.art.bot.length, metal: archMetalFrom(p.art.metal), stones: p.art.stones });
  }
  return pieces;
}

export async function submitBudgetRequest({
  batch,
  batchNumber,
  source,
  identity,
}: {
  batch: BatchProject[];
  batchNumber: number;
  source: "site" | "platform";
  identity?: BusinessIdentity;
}): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured() || batch.length === 0) {
    return { ok: false };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const companyName = identity?.companyName ?? null;
  const contactName = identity?.contactName ?? null;
  const contactEmail = identity?.email ?? user?.email ?? "";

  if (!contactEmail) {
    // Nem logado, nem com identidade preenchida — não tem pra quem responder.
    return { ok: false };
  }

  const { error } = await supabase.from("budget_requests").insert({
    source,
    client_id: user?.id ?? null,
    company_name: companyName,
    contact_name: contactName,
    contact_email: contactEmail,
    segment: "single",
    summary: summaryFor(batch),
    estimated_value: estimatedValueFor(batch),
    design_data: { batchNumber, batch, pieces: piecesFor(batch) },
    status: "pending",
  });

  if (error) {
    return { ok: false };
  }

  return { ok: true };
}
