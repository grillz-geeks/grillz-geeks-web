"use client";

import { CreditCard, Package } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { ClickableRow } from "@/components/admin/clickable-row";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { OrderStageBadge } from "@/components/admin/order-stage-badge";
import { MeasurementsEditor } from "@/components/client-area/measurements-editor";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import type { MockClient, MockOrder } from "@/lib/mock/admin";
import { measurementProfilesFor } from "@/lib/mock/measurements";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

type Tab = "data" | "orders" | "payments" | "timeline" | "measurements";

const TABS: { value: Tab; label: string }[] = [
  { value: "data", label: "Data" },
  { value: "orders", label: "Projects & Orders" },
  { value: "payments", label: "Payments" },
  { value: "timeline", label: "Timeline" },
  { value: "measurements", label: "Measurements & mold" },
];

/**
 * Abas do detalhe de cliente — markup e classes literais do artefato
 * (.tabs-list / .tabs-trigger / .detail-grid / .timeline).
 */
export function ClientDetailTabs({
  client,
  stats,
}: {
  client: MockClient;
  stats: { totalOrders: number; totalSpent: number; balanceDue: number; orders: MockOrder[] };
}) {
  const [tab, setTab] = useState<Tab>("data");

  const timelineEvents = [
    { date: client.firstContact, label: "First contact" },
    ...stats.orders.flatMap((order) =>
      order.timeline.map((event) => ({ date: event.date, label: `${order.orderNumber} — ${event.label}` })),
    ),
  ].sort((a, b) => (a.date < b.date ? -1 : 1));

  return (
    <>
      <div className="tabs-list">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`tabs-trigger${tab === t.value ? " active" : ""}`}
            onClick={() => setTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 16 }}>
        {tab === "data" ? (
          <>
            <div className="grid-2">
              <div className="card">
                <p className="card-title muted">Total orders</p>
                <p style={{ fontSize: 22, fontWeight: 650 }}>{stats.totalOrders}</p>
              </div>
              <div className="card">
                <p className="card-title muted">Total spent</p>
                <p style={{ fontSize: 22, fontWeight: 650 }}>{formatCurrency(stats.totalSpent)}</p>
              </div>
            </div>
            <div className="card">
              <div className="card-header">
                <p className="card-title">Contact</p>
              </div>
              <dl className="detail-grid">
                <div>
                  <dt>Email</dt>
                  <dd>{client.email}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{client.phone}</dd>
                </div>
                <div>
                  <dt>First contact</dt>
                  <dd>{client.firstContact}</dd>
                </div>
                <div>
                  <dt>Balance due</dt>
                  <dd>{formatCurrency(stats.balanceDue)}</dd>
                </div>
              </dl>
            </div>
            <div className="card">
              <div className="card-header">
                <p className="card-title">Notes</p>
              </div>
              <p className="text-sm muted">{client.notes || "No notes yet."}</p>
            </div>
            <div className="card">
              <div className="card-header">
                <p className="card-title">Conversion summary</p>
              </div>
              <p className="text-sm muted">
                First contact on {client.firstContact}. Since then, {stats.totalOrders} order(s) and{" "}
                {formatCurrency(stats.totalSpent)} in completed payments — currently segmented as{" "}
                <strong>{client.segment === "recurrent" ? "Recurrent" : "Single"}</strong>.
              </p>
            </div>
          </>
        ) : null}

        {tab === "orders" ? (
          stats.orders.length === 0 ? (
            <ListEmptyState icon={Package} title="No orders from this client yet." />
          ) : (
            <div className="card p0">
              <table className="gg-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Project</th>
                    <th>Stage</th>
                    <th>Due date</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {stats.orders.map((order) => (
                    <ClickableRow key={order.id} href={`/admin/production/${order.id}`}>
                      <td style={{ fontWeight: 600 }}>{order.orderNumber}</td>
                      <td>{order.project}</td>
                      <td>
                        <OrderStageBadge stage={order.stage} />
                      </td>
                      <td className="muted">{order.dueDate}</td>
                      <td />
                    </ClickableRow>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : null}

        {tab === "payments" ? (
          stats.orders.length === 0 ? (
            <ListEmptyState icon={CreditCard} title="No payments from this client yet." />
          ) : (
            <div className="card p0">
              <table className="gg-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Due date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.orders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 600 }}>{order.project}</td>
                      <td>{formatCurrency(order.paymentAmount)}</td>
                      <td>
                        <OrderPaymentStatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="muted">{order.dueDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : null}

        {tab === "measurements" ? <MeasurementsEditor initialProfiles={measurementProfilesFor(client)} /> : null}

        {tab === "timeline" ? (
          <div className="card">
            <ul className="timeline">
              {timelineEvents.map((event, index) => (
                <li key={`${event.date}-${index}`} className="timeline-item">
                  <div className="timeline-dot-col">
                    <div className="timeline-dot" />
                    {index < timelineEvents.length - 1 ? <div className="timeline-line" /> : null}
                  </div>
                  <div className="timeline-body">
                    <div>
                      <p className="timeline-label">{event.label}</p>
                      <p className="timeline-date">{event.date}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </>
  );
}
