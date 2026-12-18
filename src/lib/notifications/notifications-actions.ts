"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Marca uma notificação como lida de verdade (função `mark_notification_read`). */
export async function markNotificationRead(notificationId: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_notification_read", { notification_id: notificationId });
  return { ok: !error };
}

/** Marca todas as notificações visíveis como lidas (botão "Mark all as read"). */
export async function markAllNotificationsRead(notificationIds: string[]): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured() || notificationIds.length === 0) return { ok: false };

  const supabase = await createClient();
  const results = await Promise.all(
    notificationIds.map((id) => supabase.rpc("mark_notification_read", { notification_id: id })),
  );
  return { ok: results.every((r) => !r.error) };
}

/**
 * Cria uma notificação pra um destinatário específico (cliente dono do
 * pedido, por exemplo) — usada pelas ações do Admin que já mexem em
 * pedidos (ver src/lib/orders/orders-actions.ts). Sem Supabase/tabela,
 * não falha nada — só não grava.
 */
export async function notify(params: {
  recipientId: string | null;
  kind: string;
  title: string;
  body: string;
  href?: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) return;

  const supabase = await createClient();
  await supabase.from("notifications").insert({
    recipient_id: params.recipientId,
    kind: params.kind,
    title: params.title,
    body: params.body,
    href: params.href ?? null,
  });
}
