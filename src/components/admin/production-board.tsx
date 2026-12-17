"use client";

import { CalendarBlank, DotsThree, Package } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { Badge } from "@/components/platform/badge";
import { PriorityBadge } from "@/components/admin/priority-badge";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { ORDER_STAGES, type MockOrder } from "@/lib/mock/admin";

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
 */
export function ProductionBoard({ orders }: { orders: MockOrder[] }) {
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
            <div key={stage.value} className="kanban-col" data-stage={stage.value}>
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
                      className={`kanban-card seg-${order.segment}`}
                    >
                      <div className="kc-top">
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
