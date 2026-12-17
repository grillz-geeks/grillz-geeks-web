/**
 * Leitura dos pedidos de produção reais (quadro "Production" do
 * Dashboard + /admin/production/[id]) — ver
 * supabase/migrations/20261217010000_orders.sql e orders-actions.ts
 * (quem grava). Mesmo padrão de fallback gracioso do resto da
 * plataforma: sem Supabase configurado, ou migration ainda não rodada,
 * ou nenhum pedido real ainda, continua mostrando o pedido de teste
 * fictício (`mockOrders`).
 */
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  mockOrders,
  type MockOrder,
  type MockOrderItem,
  type OrderStage,
  type OrderPaymentStatus,
  type OrderSegment,
} from "@/lib/mock/admin";

type OrderRow = {
  id: string;
  order_number: string;
  client_name: string;
  project: string;
  stage: OrderStage;
  priority: "urgent" | "normal";
  payment_status: OrderPaymentStatus;
  payment_amount: number;
  received_at: string;
  due_date: string | null;
  paid_at: string | null;
  segment: OrderSegment;
  collaborator_id: string | null;
  collaborator_percentage: number | null;
  client_note: string | null;
  items: MockOrderItem[] | null;
  timeline: { date: string; label: string }[] | null;
};

const ORDER_COLUMNS =
  "id, order_number, client_name, project, stage, priority, payment_status, payment_amount, received_at, due_date, paid_at, segment, collaborator_id, collaborator_percentage, client_note, items, timeline";

function toMockShape(row: OrderRow): MockOrder {
  return {
    id: row.id,
    orderNumber: row.order_number,
    client: row.client_name,
    project: row.project,
    stage: row.stage,
    priority: row.priority,
    paymentStatus: row.payment_status,
    paymentAmount: Number(row.payment_amount),
    receivedAt: row.received_at,
    dueDate: row.due_date ?? "",
    paidAt: row.paid_at ?? undefined,
    segment: row.segment,
    collaboratorId: row.collaborator_id,
    collaboratorPercentage: row.collaborator_percentage,
    clientNote: row.client_note ?? undefined,
    items: row.items ?? [],
    timeline: row.timeline ?? [],
  };
}

/** Todos os pedidos reais visíveis à pessoa logada (RLS já filtra: staff vê tudo, cliente só os seus). */
export async function getOrders(): Promise<MockOrder[]> {
  if (!isSupabaseConfigured()) {
    return mockOrders;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .order("received_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return mockOrders;
  }

  return (data as unknown as OrderRow[]).map(toMockShape);
}

/** Um pedido real por id — cai pro mock se não existir (mesma lógica de getOrders). */
export async function getOrder(id: string): Promise<MockOrder | undefined> {
  if (!isSupabaseConfigured()) {
    return mockOrders.find((o) => o.id === id);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return mockOrders.find((o) => o.id === id);
  }

  return toMockShape(data as unknown as OrderRow);
}
