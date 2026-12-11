import { notFound } from "next/navigation";
import { BackLink } from "@/components/admin/back-link";
import { OrderActionsMenu } from "@/components/admin/order-actions-menu";
import { OrderAssignmentCard } from "@/components/admin/order-assignment-card";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { OrderStageBadge } from "@/components/admin/order-stage-badge";
import { PriorityBadge } from "@/components/admin/priority-badge";
import { SegmentBadge } from "@/components/admin/segment-badge";
import { TimelineImageSlot } from "@/components/admin/timeline-image-slot";
import { getMockOrder, mockOrders } from "@/lib/mock/admin";

export function generateStaticParams() {
  return mockOrders.map((order) => ({ id: order.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = getMockOrder(id);
  return { title: order ? `Order ${order.orderNumber}` : "Order" };
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

/**
 * Detalhe do pedido — markup e classes literais do artefato Admin
 * aprovado (.detail-grid / .timeline, ver admin-theme.css).
 *
 * O artefato tem uma versão bem mais completa dessa tela (ficha de
 * preço por dente, divisão do pedido entre vários colaboradores,
 * aceite/recusa pelo colaborador, cobrança por etapas e um quadro de
 * revisão de design com "pins" sobre a imagem) — isso depende do
 * mesmo gerador de arcada dentária (SVG) do configurador Custom
 * Grillz do site público, que ainda está parado esperando a Thais.
 * Por ora só portamos a versão mais simples (que já existia): dados
 * do pedido, atribuição de colaborador, itens e linha do tempo —
 * avisar a Thais e perguntar se quer a versão completa como próxima
 * etapa.
 */
export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getMockOrder(id);

  if (!order) {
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
          <OrderActionsMenu />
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

      <OrderAssignmentCard
        collaboratorId={order.collaboratorId}
        collaboratorPercentage={order.collaboratorPercentage}
      />

      <div className="card">
        <div className="card-header">
          <p className="card-title">Items</p>
        </div>
        {order.items.length === 0 ? (
          <p className="text-sm muted">No items on this order yet.</p>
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

      <div className="card">
        <div className="card-header">
          <p className="card-title">Timeline</p>
        </div>
        <ul className="timeline">
          {order.timeline.map((event, index) => (
            <li key={event.date} className="timeline-item">
              <div className="timeline-dot-col">
                <div className="timeline-dot" />
                {index < order.timeline.length - 1 ? <div className="timeline-line" /> : null}
              </div>
              <div className="timeline-body">
                <div>
                  <p className="timeline-label">{event.label}</p>
                  <p className="timeline-date">{event.date}</p>
                </div>
                <TimelineImageSlot />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
