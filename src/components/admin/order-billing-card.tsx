"use client";

import { useState } from "react";
import type { MockOrder } from "@/lib/mock/admin";
import { GgModal } from "@/components/platform/gg-modal";

export type PayStatus = "paid" | "sent" | "overdue" | "scheduled";
export type PayPlan = { dep: PayStatus; bal: PayStatus };

export function seedPayPlan(order: MockOrder): PayPlan | null {
  if (order.paymentAmount === 0) return null;
  if (order.paymentStatus === "paid") return { dep: "paid", bal: "paid" };
  if (order.paymentStatus === "overdue") return { dep: "overdue", bal: "scheduled" };
  return { dep: "sent", bal: "scheduled" };
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

const TONE: Record<PayStatus, [string, string]> = {
  paid: ["Paid", "done"],
  sent: ["Charge sent", "approve"],
  overdue: ["Overdue", "late"],
  scheduled: ["Scheduled · on delivery", "muted"],
};

/**
 * Cobrança em duas etapas (depósito 50% / saldo 50%) — porte de `drawPay`
 * do artefato. Gateway de pagamento ainda não está ligado — tudo aqui é
 * simulado (.sim-tag no cabeçalho avisa isso).
 */
export function OrderBillingCard({
  order,
  plan,
  onMarkPaid,
  onLog,
  toast,
}: {
  order: MockOrder;
  plan: PayPlan | null;
  onMarkPaid: (key: "dep" | "bal") => void;
  onLog: (text: string) => void;
  toast: (msg: string) => void;
}) {
  const [pixKey, setPixKey] = useState<"dep" | "bal" | null>(null);
  const half = Math.round(order.paymentAmount / 2);

  function row(key: "dep" | "bal", label: string, amount: number) {
    const status = plan![key];
    const [toneLabel, tone] = TONE[status];
    return (
      <div
        key={key}
        style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderTop: "1px solid rgba(12,34,102,.08)" }}
      >
        <div>
          <p style={{ fontWeight: 600, margin: 0 }}>{label}</p>
          <small className="muted">{formatCurrency(amount)}</small>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          <span className={`badge badge-outline tone-${tone}`}>{toneLabel}</span>
          {status !== "paid" ? (
            <>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => setPixKey(key)}>
                Pix link
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  onLog(`Payment reminder sent · ${key === "dep" ? "deposit" : "balance"}`);
                  toast("Reminder sent by e-mail and WhatsApp (simulated).");
                }}
              >
                Send reminder
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => {
                  onMarkPaid(key);
                  onLog(`Payment received · ${key === "dep" ? "deposit" : "balance"}`);
                  toast("Marked as paid.");
                }}
              >
                Mark paid
              </button>
            </>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="card" id="x-pay">
      <div className="card-header" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <p className="card-title">Billing</p>
        <span className="sim-tag">Simulated · gateway not connected</span>
      </div>

      {!plan ? (
        <p className="text-sm muted">No estimate approved yet — a charge can be created after the budget is approved.</p>
      ) : (
        <>
          <p className="text-sm muted" style={{ margin: "0 0 8px" }}>
            50% deposit when the design is approved, 50% balance on delivery. Reminders go out automatically 3 days before and on the due date.
          </p>
          {row("dep", "Deposit · 50%", half)}
          {row("bal", "Balance · 50%", order.paymentAmount - half)}
        </>
      )}

      {pixKey ? (
        <GgModal onClose={() => setPixKey(null)}>
          <h3>Pix charge</h3>
          <p className="text-sm muted">Link that would be sent to {order.client}.</p>
          <div className="pixcode">{`00020126580014br.gov.bcb.pix0136grillzgeeks-${order.id}-${pixKey}5204000053039865802BR`}</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <button type="button" className="btn btn-outline" onClick={() => setPixKey(null)}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-default"
              onClick={() => {
                onLog(`Pix link sent · ${pixKey === "dep" ? "deposit" : "balance"}`);
                toast("Pix link sent (simulated).");
                setPixKey(null);
              }}
            >
              Send to client
            </button>
          </div>
        </GgModal>
      ) : null}
    </div>
  );
}
