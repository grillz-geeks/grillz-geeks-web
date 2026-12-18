import { Package } from "@phosphor-icons/react/dist/ssr";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/admin/back-link";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { OrderActionsMenu } from "@/components/admin/order-actions-menu";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { OrderStageBadge } from "@/components/admin/order-stage-badge";
import { PriorityBadge } from "@/components/admin/priority-badge";
import { SegmentBadge } from "@/components/admin/segment-badge";
import { OrderWorkspace, type Viewer } from "@/components/admin/order-workspace";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getMockCollaboratorByEmail, mockClients, mockOrders } from "@/lib/mock/admin";
import { getOrder } from "@/lib/orders/orders-data";

export function generateStaticParams() {
  return mockOrders.map((order) => ({ id: order.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  return { title: order ? `Order ${order.orderNumber}` : "Order" };
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

/**
 * Detalhe do pedido — markup e classes literais do artefato Admin aprovado
 * (.detail-grid / .ficha / .ds-* / .feed / .pay-*, ver admin-theme.css).
 * O restante do artefato (ficha de preço por dente, divisão do pedido,
 * aceite/recusa, feed de atividade, revisão de design com pins e cobrança
 * em duas etapas) fica em `OrderWorkspace` — tudo com dados fictícios,
 * nada salvo de verdade ainda (mesma regra do resto da Área administrativa
 * nesta fase).
 */
export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);

  if (!order) {
    notFound();
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) redirect("/login");

  const client = mockClients.find((c) => c.name === order.client) ?? null;

  const viewer: Viewer =
    currentUser.role === "employee"
      ? { role: "employee", name: getMockCollaboratorByEmail(currentUser.email)?.name ?? currentUser.email, collaboratorId: getMockCollaboratorByEmail(currentUser.email)?.id ?? null }
      : { role: "admin", name: "Studio" };

  // Employee só pode ver pedidos atribuídos a si (regra do CLAUDE.md) —
  // sem isso, qualquer employee logado conseguia abrir a ficha completa
  // de um pedido de outro colaborador só digitando o id na URL.
  if (viewer.role === "employee" && order.collaboratorId !== viewer.collaboratorId) {
    notFound();
  }

  return (
    <>
      <div>
        <BackLink href="/admin" label="Back to production" />
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 8 }}>
          <h1 className="page-title">Order {order.orderNumber}</h1>
          <OrderStageBadge stage={order.stage} />
          <PriorityBadge priority={order.priority} />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 4 }}>
          <p className="muted">{order.client}</p>
          <OrderActionsMenu orderId={order.id} stage={order.stage} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <p className="card-title">Order details</p>
        </div>
        <dl className="detail-grid">
          <div>
            <dt>Segment</dt>
            <dd>
              <SegmentBadge segment={order.segment} />
            </dd>
          </div>
          <div>
            <dt>Payment status</dt>
            <dd>
              <OrderPaymentStatusBadge status={order.paymentStatus} />
            </dd>
          </div>
          <div>
            <dt>Amount</dt>
            <dd>{formatCurrency(order.paymentAmount)}</dd>
          </div>
          <div>
            <dt>Received</dt>
            <dd>{order.receivedAt}</dd>
          </div>
          <div>
            <dt>Due date</dt>
            <dd>{order.dueDate}</dd>
          </div>
          {order.clientNote ? (
            <div className="span-2">
              <dt>Client note</dt>
              <dd>{order.clientNote}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div className="card">
        <div className="card-header">
          <p className="card-title">Items</p>
        </div>
        {order.items.length === 0 ? (
          <ListEmptyState icon={Package} title="No items on this order yet." />
        ) : (
          <ul className="divide-y">
            {order.items.map((item) => (
              <li key={item.id} style={{ padding: "8px 0" }}>
                <p className="text-sm">{item.label}</p>
                {item.notes ? <p className="text-xs muted">{item.notes}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <OrderWorkspace order={order} client={client} viewer={viewer} />
    </>
  );
}
