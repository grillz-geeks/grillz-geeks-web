"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CalendarBlank } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/platform/badge";
import { PriorityBadge } from "@/components/admin/priority-badge";
import { briefOf } from "@/lib/mock/order-brief";
import { updateOrderStage } from "@/lib/orders/orders-actions";
import {
  ORDER_STAGES,
  SEED_PENDING_ACCEPT_IDS,
  collaboratorPercentage,
  type MockCollaborator,
  type MockOrder,
  type OrderStage,
} from "@/lib/mock/admin";

const BOARD_STAGES = ORDER_STAGES.filter((stage) => stage.value !== "archived");

const DOT_VAR_BY_STAGE: Record<string, string> = {
  newRequest: "var(--s-new)",
  inDesign: "var(--s-design)",
  awaitingApproval: "var(--s-approve)",
  needsRevision: "var(--s-late)",
  delivered: "var(--s-done)",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

function DueChip({ dueDate, now }: { dueDate: string; now: number }) {
  if (!dueDate || dueDate === "—") return null;
  const diffDays = Math.ceil((new Date(`${dueDate}T23:59:59`).getTime() - now) / 86_400_000);
  if (diffDays < 0) return <span className="due-chip late">{-diffDays}d late</span>;
  if (diffDays === 0) return <span className="due-chip soon">Today</span>;
  return <span className={diffDays <= 3 ? "due-chip soon" : "due-chip"}>in {diffDays}d</span>;
}

/**
 * Dashboard do colaborador (employee) — porte literal de `renderMyTasks()`
 * do artefato Admin aprovado (.mt-sec / .mt-row / #x-pending / .kanban-*,
 * ver src/app/admin/admin-theme.css). É uma tela DIFERENTE do dashboard
 * do admin — não é o mesmo bento+quadro de produção com dado filtrado, é
 * só o card de pedidos aguardando aceite e um quadro único com todos os
 * estágios (exceto Archived).
 *
 * Simplificação assumida (sem artefato que resolva): o artefato calcula
 * "N of M teeth" quando o pedido foi dividido entre colaboradores — como
 * a divisão (`parts`) hoje só existe como estado local da tela do pedido,
 * não dá pra saber aqui quantos dentes são "meus" de fato; mostramos o
 * total de dentes da ficha do pedido inteiro.
 */
export function MyTasksBoard({ collaborator, orders: initialOrders }: { collaborator: MockCollaborator; orders: MockOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropStage, setDropStage] = useState<OrderStage | null>(null);
  const router = useRouter();
  const [, startTransition] = useTransition();

  const now = new Date().getTime();
  const pending = orders.filter((order) => SEED_PENDING_ACCEPT_IDS.includes(order.id));
  const active = orders
    .filter((order) => !SEED_PENDING_ACCEPT_IDS.includes(order.id) && order.stage !== "delivered" && order.stage !== "archived")
    .slice()
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const done = orders.filter((order) => order.stage === "delivered" || order.stage === "archived");

  function share(order: MockOrder) {
    const pct = order.collaboratorPercentage ?? collaboratorPercentage(collaborator, order.segment);
    return (order.paymentAmount * pct) / 100;
  }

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
    <>
      {pending.length ? (
        <div className="card" id="x-pending">
          <div className="card-header">
            <p className="card-title">Waiting for your answer</p>
            <p className="card-description">
              You were assigned {pending.length} task{pending.length === 1 ? "" : "s"}. Accept or decline on the order page.
            </p>
          </div>
          {pending.map((order) => (
            <div
              key={order.id}
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 0",
                borderTop: "1px solid rgba(12,34,102,.08)",
              }}
            >
              <div>
                <p style={{ margin: 0, fontWeight: 600 }}>
                  {order.orderNumber} · {order.project}
                </p>
                <small className="muted">
                  {order.client} · due {order.dueDate}
                </small>
              </div>
              <Link href={`/admin/production/${order.id}`} className="btn btn-sm btn-default">
                Review &amp; respond
              </Link>
            </div>
          ))}
        </div>
      ) : null}

      <section className="mt-sec" id="mt-board">
        <div className="sec-head">
          <h2 className="sec-title">My Tasks</h2>
        </div>
        <div className="kanban-grid" style={{ gridTemplateColumns: `repeat(${BOARD_STAGES.length}, minmax(188px, 1fr))` }}>
          {BOARD_STAGES.map((stage) => {
            const stageOrders = stage.value === "delivered" ? done.filter((order) => order.stage === "delivered") : active.filter((order) => order.stage === stage.value);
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
                    <p className="text-xs muted">No tasks here.</p>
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
                        className={`kanban-card mt-row${draggingId === order.id ? " dragging" : ""}`}
                      >
                        <div className="kanban-card-row">
                          <span style={{ fontWeight: 600 }}>{order.orderNumber}</span>
                          <PriorityBadge priority={order.priority} />
                        </div>
                        <p className="kanban-card-client">{order.project}</p>
                        <small className="muted">{order.client}</small>
                        <div className="kanban-card-row">
                          <span className="kanban-card-meta">
                            <CalendarBlank className="icon" />
                            {order.dueDate}
                          </span>
                          <DueChip dueDate={order.dueDate} now={now} />
                        </div>
                        <div className="kanban-card-foot">
                          <span className="kanban-card-meta">{briefOf(order).teeth} teeth</span>
                          <b>{formatCurrency(share(order))}</b>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
