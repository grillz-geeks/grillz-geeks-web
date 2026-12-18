"use client";

import { CheckCircle, CreditCard } from "@phosphor-icons/react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PaymentStatusBadge } from "@/components/client-area/payment-status-badge";
import { GgModal } from "@/components/platform/gg-modal";
import { useGgToast } from "@/components/platform/gg-toast";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { payOrder } from "@/lib/orders/orders-actions";
import type { MockPayment } from "@/lib/mock/payments";

function formatCurrency(amount: number) {
  return amount.toLocaleString("en-US", { style: "currency", currency: "BRL" });
}

/** Grade de QR code fictícia (não é um QR de verdade, só o visual do artefato). */
function PixQrCode({ seed }: { seed: string }) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const cells = Array.from({ length: 441 }, (_, i) => {
    const r = Math.floor(i / 21);
    const c = i % 21;
    const finder =
      (r < 7 && c < 7) ||
      (r < 7 && c > 13) ||
      (r > 13 && c < 7)
        ? r % 6 === 0 || c % 6 === 0 || (r > 1 && r < 5 && c > 1 && c < 5) || (r > 1 && r < 5 && c > 15 && c < 19) || (r > 15 && r < 19 && c > 1 && c < 5)
        : ((i * 7 + r * 3 + hash) % 5) < 2;
    return finder;
  });
  return (
    <div className="qr">
      {cells.map((on, i) => (
        <i key={i} className={on ? "k" : ""} />
      ))}
    </div>
  );
}

type PayMethod = "pix" | "card";

/**
 * Simulação local de pagamento (sem o Stripe de verdade ainda). O botão
 * "Pay" abre um modal com Pix (QR + código, simulados) ou Cartão —
 * porte do modal de pagamento do artefato. Nada aqui cobra de verdade.
 */
export function PaymentsTable({ payments: initialPayments }: { payments: MockPayment[] }) {
  const [payments, setPayments] = useState(initialPayments);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [method, setMethod] = useState<PayMethod>("pix");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { toast, toastNode } = useGgToast();

  const totalDue = payments
    .filter((p) => p.status === "due" || p.status === "overdue")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const payingPayment = payingId ? payments.find((p) => p.id === payingId) : null;

  function confirmPayment() {
    if (!payingId) return;
    const orderId = payingId;
    setPayments((prev) =>
      prev.map((p) =>
        p.id === orderId
          ? { ...p, status: "paid" as const, paidAt: new Date().toISOString().slice(0, 10) }
          : p,
      ),
    );
    setPayingId(null);
    toast("Payment confirmed (simulated).");
    startTransition(async () => {
      await payOrder(orderId);
      router.refresh();
    });
  }

  return (
    <>
      <div>
        <h1 className="page-title">Payments</h1>
        <p className="text-sm muted" style={{ marginTop: 4 }}>
          Check your balance, payment history and what is due per project.
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <p className="card-title muted">Balance due</p>
          <p style={{ fontSize: 22, fontWeight: 650 }}>{formatCurrency(totalDue)}</p>
        </div>
        <div className="card">
          <p className="card-title muted">Total paid</p>
          <p style={{ fontSize: 22, fontWeight: 650 }}>{formatCurrency(totalPaid)}</p>
        </div>
      </div>

      <div className="card p0 table-scroll-card">
        <table className="gg-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Due date</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 0 }}>
                  <ListEmptyState icon={CreditCard} title="No payments yet." />
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
              <tr key={payment.id}>
                <td style={{ fontWeight: 600 }}>{payment.projectName}</td>
                <td>{formatCurrency(payment.amount)}</td>
                <td>
                  <PaymentStatusBadge status={payment.status} />
                </td>
                <td className="muted">{payment.status === "paid" ? payment.paidAt : payment.dueDate}</td>
                <td style={{ textAlign: "right" }}>
                  {payment.status === "paid" ? (
                    <span className="text-sm muted" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <CheckCircle className="icon" />
                      Paid
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm btn-default"
                      onClick={() => {
                        setMethod("pix");
                        setPayingId(payment.id);
                      }}
                    >
                      <CreditCard className="icon" />
                      Pay
                    </button>
                  )}
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <p className="card-title">How billing works</p>
        <p className="text-sm muted" style={{ margin: "6px 0 0" }}>
          50% deposit when you approve the design and 50% on delivery. We send reminders by e-mail and WhatsApp 3
          days before each due date.
        </p>
      </div>

      <p className="text-xs muted">
        Payments will be processed by Stripe. For now, this is just a simulation — nothing is actually charged.
      </p>

      {payingPayment ? (
        <GgModal onClose={() => setPayingId(null)}>
          <h3>Pay {formatCurrency(payingPayment.amount)}</h3>
          <p className="text-sm muted" style={{ margin: 0 }}>
            {payingPayment.projectName}
          </p>
          <span className="sim-tag" style={{ marginTop: 8 }}>
            Simulated · nothing is charged
          </span>

          <div className="pay-tabs">
            <button type="button" className={method === "pix" ? "on" : ""} onClick={() => setMethod("pix")}>
              Pix
            </button>
            <button type="button" className={method === "card" ? "on" : ""} onClick={() => setMethod("card")}>
              Card
            </button>
          </div>

          {method === "pix" ? (
            <>
              <PixQrCode seed={payingPayment.id} />
              <div className="pixcode">
                {`00020126580014br.gov.bcb.pix0136grillzgeeks-${payingPayment.id}5204000053039865802BR`}
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => toast("Pix code copied (simulated).")}
              >
                Copy Pix code
              </button>
            </>
          ) : (
            <>
              <div className="fld">
                <label>Card number</label>
                <input defaultValue="4242 4242 4242 4242" />
              </div>
              <div className="fld-2">
                <div className="fld">
                  <label>Expiry</label>
                  <input defaultValue="12/30" />
                </div>
                <div className="fld">
                  <label>CVC</label>
                  <input defaultValue="123" />
                </div>
              </div>
              <div className="fld">
                <label>Installments</label>
                <select>
                  <option>1x of {formatCurrency(payingPayment.amount)}</option>
                  <option>2x of {formatCurrency(payingPayment.amount / 2)}</option>
                  <option>3x of {formatCurrency(payingPayment.amount / 3)}</option>
                </select>
              </div>
            </>
          )}

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
            <button type="button" className="btn btn-outline" onClick={() => setPayingId(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-default" disabled={pending} onClick={confirmPayment}>
              {method === "pix" ? "I paid — confirm" : `Pay ${formatCurrency(payingPayment.amount)}`}
            </button>
          </div>
        </GgModal>
      ) : null}

      {toastNode}
    </>
  );
}
