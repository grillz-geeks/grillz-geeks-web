import type { SupabaseClient } from "@supabase/supabase-js";
import { clientNotifications, adminNotifications, type MockNotification } from "@/lib/mock/notifications";

type NotificationRow = {
  id: string;
  created_at: string;
  kind: MockNotification["kind"];
  title: string;
  body: string;
  href: string | null;
  read: boolean;
};

function fromRow(row: NotificationRow): MockNotification & { read: boolean } {
  const createdDate = row.created_at.slice(0, 10);
  const isToday = createdDate === new Date().toISOString().slice(0, 10);
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    time: createdDate,
    group: isToday ? "new" : "earlier",
    href: row.href ?? undefined,
    read: row.read,
  };
}

/**
 * Notificações reais de quem está logado — cliente vê as próprias
 * (recipient_id = o próprio id); staff (admin/employee) vê também os
 * avisos gerais da equipe (recipient_id nulo). Sem tabela ainda (ou
 * sem linha nenhuma), cai no dado fictício de sempre.
 */
export async function getNotifications(
  supabase: SupabaseClient,
  area: "client" | "staff",
): Promise<(MockNotification & { read?: boolean })[]> {
  const { data, error } = await supabase
    .from("notifications")
    .select("id, created_at, kind, title, body, href, read")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) {
    return area === "client" ? clientNotifications : adminNotifications;
  }

  if (data.length === 0) {
    return area === "client" ? clientNotifications : adminNotifications;
  }

  return (data as NotificationRow[]).map(fromRow);
}
