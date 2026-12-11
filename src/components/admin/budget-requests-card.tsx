"use client";

import { useState } from "react";
import { File } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/platform/badge";
import { BentoTile } from "@/components/platform/bento-tile";
import type { MockBudgetRequest } from "@/lib/mock/admin";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

function daysSince(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

/**
 * Card de um orçamento recebido, dentro da gaveta "All budget requests"
 * (.bq / .bq-head / .bq-meta / .bq-sum / .bq-foot, classes literais do
 * artefato aprovado). O artefato também mostra uma miniatura da arcada
 * com as peças pedidas (.bq-prev) — isso ainda não foi portado (é um
 * gerador de SVG 3D parecido com o do PixelEdge, só que bem maior) e
 * fica pra uma tarefa separada.
 */
function RequestRow({
  request,
  onDecide,
}: {
  request: MockBudgetRequest;
  onDecide: (id: string, status: "approved" | "rejected") => void;
}) {
  const pending = request.status === "pending";
  const age = daysSince(request.receivedAt);
  const stale = pending && age > 7;

  return (
    <article className={stale ? "bq stale" : "bq"}>
      <header className="bq-head">
        <div>
          <h4>{request.client}</h4>
          <div className="bq-meta">
            <span className="bq-src">{request.source === "site" ? "Website" : "Manual"}</span>
            <span>{request.receivedAt}</span>
          </div>
        </div>
        {pending ? (
          <span className={stale ? "bq-age late" : "bq-age"}>
            {stale ? `${age} days waiting` : age === 0 ? "Today" : `${age}d ago`}
          </span>
        ) : null}
      </header>
      <p className="bq-sum">{request.summary}</p>
      <footer className="bq-foot">
        <div>
          <small>Estimate</small>
          <b>{formatCurrency(request.value)}</b>
        </div>
        <div className="bq-act">
          {request.status === "approved" ? (
            <Badge tone="done">Sent to client</Badge>
          ) : request.status === "rejected" ? (
            <Badge tone="late">Rejected</Badge>
          ) : (
            <>
              <button type="button" className="btn btn-sm bq-approve" onClick={() => onDecide(request.id, "approved")}>
                Approve
              </button>
              <button type="button" className="btn btn-sm btn-outline">
                Edit
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost bq-rej"
                onClick={() => onDecide(request.id, "rejected")}
              >
                Reject
              </button>
            </>
          )}
        </div>
      </footer>
    </article>
  );
}

/**
 * Tile "Budget requests" do dashboard + a gaveta que abre com todos os
 * pedidos (.drawer-overlay / .drawer-panel, classes literais). No
 * artefato aprovado não existe uma lista separada de orçamentos na
 * tela — só esse tile (que muda de cor conforme o estado) e a gaveta.
 */
export function BudgetRequestsCard({ requests }: { requests: MockBudgetRequest[] }) {
  const [items, setItems] = useState(requests);
  const [open, setOpen] = useState(false);

  function decide(id: string, status: "approved" | "rejected") {
    setItems((current) => current.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  const pending = items.filter((r) => r.status === "pending");
  const oldest = pending.reduce((max, r) => Math.max(max, daysSince(r.receivedAt)), 0);
  const tone = pending.length === 0 ? "done" : oldest > 7 ? "late" : "approve";
  const sub = pending.length === 0 ? "All caught up" : oldest > 7 ? `Oldest waiting ${oldest} days` : "Awaiting your review";

  return (
    <>
      <BentoTile
        tone={tone}
        icon={File}
        label="Budget requests"
        value={pending.length}
        sub={sub}
        goLabel="View all"
        onClick={() => setOpen(true)}
      />

      <div className="drawer-overlay" hidden={!open} onClick={() => setOpen(false)}>
        <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
          <div className="drawer-header">
            <h2 className="card-title" style={{ fontSize: 18 }}>
              All budget requests
            </h2>
            <button type="button" className="icon-only" aria-label="Close" onClick={() => setOpen(false)}>
              ×
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {items.map((request) => (
              <RequestRow key={request.id} request={request} onDecide={decide} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
