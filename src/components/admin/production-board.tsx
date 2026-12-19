"use client";

import { CalendarBlank, DotsThree, Package } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/platform/badge";
import { PriorityBadge } from "@/components/admin/priority-badge";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { MouthSvg } from "@/lib/ggx/mouth";
import { briefMouthConfig, briefOf } from "@/lib/mock/order-brief";
import { updateOrderStage } from "@/lib/orders/orders-actions";
import { ORDER_STAGES, type MockOrder, type OrderStage } from "@/lib/mock/admin";

/**
 * Miniatura do pedido no card do kanban (.kc-thumb) — a arcada 2D com os
 * dentes do orçamento, com a referência do cliente desenhada por cima
 * quando o jeito que ela chegou (desenho à mão / foto enviada / mockup)
 * tiver uma arte padrão associada (ver briefMouthConfig/DEFART em
 * order-brief.ts). É a mesma config usada na ficha do pedido — aqui só
 * em miniatura (zoom recorta pros dentes do meio).
 */
function OrderThumb({ order }: { order: MockOrder }) {
  const config = briefMouthConfig(briefOf(order));
  return <MouthSvg config={config} zoom={8} />;
}

const DOT_VAR_BY_STAGE: Record<string, string> = {
  newRequest: "var(--s-new)",
  inDesign: "var(--s-design)",
  awaitingApproval: "var(--s-approve)",
  needsRevision: "var(--s-late)",
  delivered: "var(--s-done)",
  archived: "#9aa3c7",
};

const BOARD_STAGES = ORDER_STAGES.filter(
  (stage) => stage.value !== "delivered" && stage.value !== "archived",
);

/**
 * Quadro de produção único (.board-block / .kanban-grid / .kanban-col,
 * classes literais do artefato aprovado). No artefato não existem dois
 * quadros separados por segmento — é UM quadro com todos os pedidos,
 * e o cartão de cada pedido fica colorido conforme o segmento
 * (.kanban-card.seg-single / .seg-recurrent), com uma legenda
 * (.seg-key) explicando as duas cores. Isso substitui os dois quadros
 * "Single"/"Recurrent" separados que a gente tinha construído antes —
 * avisar a Thais dessa mudança (CLAUDE.md descrevia dois quadros).
 *
 * Drag-and-drop entre colunas muda a etapa do pedido (.dragging /
 * .kanban-col.drop-on já existiam no CSS do artefato, só faltava ligar
 * ao JS). O pedido fictício "test-order..." não existe no banco — move
 * só localmente, sem chamar a ação do servidor.
 */
export function ProductionBoard({ orders: initialOrders }: { orders: MockOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropStage, setDropStage] = useState<OrderStage | null>(null);
  const router = useRouter();
  const [, startTransition] = useTransition();

  function moveOrder(orderId: string, stage: OrderStage) {
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, stage } : order)));
    if (orderId.startsWith("test-order")) return;
    startTransition(async () => {
      const result = await updateOrderStage(orderId, stage);
      if (result.ok) router.refresh();
    });
  }

  function handleDrop(stage: OrderStage) {
    return (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDropStage(null);
      const orderId = event.dataTransfer.getData("text/plain");
      const order = orders.find((o) => o.id === orderId);
      if (order && order.stage !== stage) moveOrder(orderId, stage);
    };
  }

  return (
    <div className="board-block">
      <div className="sec-head" style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <h2 className="sec-title">Production</h2>
        <span className="seg-key">
          <i className="seg-single" />
          Single
        </span>
        <span className="seg-key">
          <i className="seg-recurrent" />
          Recurrent
        </span>
      </div>
      <div
        className="kanban-grid"
        style={{ gridTemplateColumns: `repeat(${BOARD_STAGES.length}, minmax(232px, 1fr))` }}
      >
        {BOARD_STAGES.map((stage) => {
          const stageOrders = orders.filter((order) => order.stage === stage.value);
          return (
            <div
              key={stage.value}
              className={`kanban-col${dropStage === stage.value ? " drop-on" : ""}`}
              data-stage={stage.value}
              onDragOver={(event) => {
                event.preventDefault();
                if (dropStage !== stage.value) setDropStage(stage.value);
              }}
              onDragLeave={() => setDropStage((current) => (current === stage.value ? null : current))}
              onDrop={handleDrop(stage.value)}
            >
              <div className="kanban-col-head">
                <span className="kanban-dot" style={{ background: DOT_VAR_BY_STAGE[stage.value] }} />
                {stage.label}
                <Badge variant="outline" className="rounded-full" style={{ background: "var(--card)" }}>
                  {stageOrders.length}
                </Badge>
              </div>
              <div className="kanban-cards">
                {stageOrders.length === 0 ? (
                  <ListEmptyState icon={Package} title="No orders here." className="border-none p-2 gap-1" />
                ) : (
                  stageOrders.map((order) => (
                    <Link
                      key={order.id}
                      href={`/admin/production/${order.id}`}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", order.id);
                        event.dataTransfer.effectAllowed = "move";
                        setDraggingId(order.id);
                      }}
                      onDragEnd={() => setDraggingId(null)}
                      className={`kanban-card seg-${order.segment}${draggingId === order.id ? " dragging" : ""}`}
                    >
                      <div className="kc-top">
                        <span className="kc-thumb">
                          <OrderThumb order={order} />
                        </span>
                        <div className="kc-info">
                          <div className="kanban-card-row">
                            <span style={{ fontWeight: 700 }}>{order.orderNumber}</span>
                            <DotsThree className="icon muted" />
                          </div>
                          <p className="kanban-card-client">{order.client}</p>
                          <span className="kanban-card-meta">
                            <Package className="icon" />
                            {order.items.length} items
                          </span>
                        </div>
                      </div>
                      <div className="kanban-card-row">
                        <span className="kanban-card-meta">
                          <CalendarBlank className="icon" />
                          {order.dueDate}
                        </span>
                        <PriorityBadge priority={order.priority} />
                      </div>
                      <div className="kanban-card-foot">
                        <span className="seg-tag">{order.segment === "recurrent" ? "Recurrent" : "Single"}</span>
                        <OrderPaymentStatusBadge status={order.paymentStatus} />
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
