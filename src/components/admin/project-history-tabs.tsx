"use client";

import { Package } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { ClickableRow } from "@/components/admin/clickable-row";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import type { MockOrder } from "@/lib/mock/admin";

type Tab = "delivered" | "archived";

function OrdersTable({ orders }: { orders: MockOrder[] }) {
  if (orders.length === 0) {
    return <ListEmptyState icon={Package} title="Nothing here yet." className="border-none" />;
  }

  return (
    <table className="gg-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Client</th>
          <th>Project</th>
          <th>Items</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <ClickableRow key={order.id} href={`/admin/production/${order.id}`}>
            <td className="muted">{order.orderNumber}</td>
            <td style={{ fontWeight: 600 }}>{order.client}</td>
            <td>{order.project}</td>
            <td className="muted">{order.items.length}</td>
            <td />
          </ClickableRow>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Abas Delivered/Archived — markup e classes literais do artefato
 * (.tabs-list / .tabs-trigger / .card.p0 / .gg-table), igual ao padrão
 * usado em ClientDetailTabs.
 */
export function ProjectHistoryTabs({
  delivered,
  archived,
}: {
  delivered: MockOrder[];
  archived: MockOrder[];
}) {
  const [tab, setTab] = useState<Tab>("delivered");

  return (
    <>
      <div className="tabs-list">
        <button
          type="button"
          className={`tabs-trigger${tab === "delivered" ? " active" : ""}`}
          onClick={() => setTab("delivered")}
        >
          Delivered <span className="badge badge-secondary">{delivered.length}</span>
        </button>
        <button
          type="button"
          className={`tabs-trigger${tab === "archived" ? " active" : ""}`}
          onClick={() => setTab("archived")}
        >
          Archived <span className="badge badge-secondary">{archived.length}</span>
        </button>
      </div>

      <div className="card p0" style={{ marginTop: 16 }}>
        <OrdersTable orders={tab === "delivered" ? delivered : archived} />
      </div>
    </>
  );
}
