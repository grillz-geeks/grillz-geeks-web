"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { File } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/platform/badge";
import { BentoTile } from "@/components/platform/bento-tile";
import { GgModal } from "@/components/platform/gg-modal";
import { Icon3D } from "@/components/platform/icon3d";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import type { BudgetPiece, MockBudgetRequest } from "@/lib/mock/admin";
import { MouthSvg } from "@/lib/ggx/mouth";
import { approveBudgetRequest, rejectBudgetRequest } from "@/lib/orders/orders-actions";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

function daysSince(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

const MAX_PREVIEWS = 3;

function DocumentLinesIcon3D({ className }: { className?: string }) {
  return <Icon3D name="documentLines" className={className} size={24} />;
}

function pieceLabel(piece: BudgetPiece) {
  return `${piece.side === "top" ? "Top" : "Bottom"} · ${piece.teeth}`;
}

/** Miniaturas 3D das peças pedidas (.bq-prev / .bp / .bp-scene / .bp-lbl, classes literais do artefato aprovado). */
function BudgetPiecePreviews({ pieces }: { pieces: BudgetPiece[] }) {
  const shown = pieces.slice(0, MAX_PREVIEWS);
  const overflow = pieces.length - shown.length;

  return (
    <div className="bq-prev">
      {shown.map((piece, i) => (
        <div key={i} className="bp">
          <div className="bp-scene bp-mouth">
            <MouthSvg config={{ [piece.side]: { n: piece.teeth, m: piece.metal, s: piece.stones } }} zoom={8} />
          </div>
          <span className="bp-lbl">{pieceLabel(piece)}</span>
        </div>
      ))}
      {overflow > 0 ? <span className="bq-more-n">+{overflow}</span> : null}
    </div>
  );
}

function EditRequestModal({
  request,
  onClose,
  onSave,
}: {
  request: MockBudgetRequest;
  onClose: () => void;
  onSave: (id: string, fields: { summary: string; value: number }) => void;
}) {
  const [summary, setSummary] = useState(request.summary);
  const [value, setValue] = useState(String(request.value));

  return (
    <GgModal onClose={onClose}>
      <h3>Edit budget request</h3>
      <p className="text-sm muted">{request.client}</p>
      <div className="field" style={{ marginTop: 12 }}>
        <label className="label" htmlFor="bq-edit-summary">
          Summary
        </label>
        <textarea
          id="bq-edit-summary"
          className="textarea"
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
      </div>
      <div className="field" style={{ maxWidth: 200 }}>
        <label className="label" htmlFor="bq-edit-value">
          Estimate (R$)
        </label>
        <input
          id="bq-edit-value"
          type="number"
          min={0}
          step={1}
          className="input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
        <button type="button" className="btn btn-outline" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-default"
          onClick={() => {
            onSave(request.id, { summary, value: Number(value) || 0 });
            onClose();
          }}
        >
          Save
        </button>
      </div>
    </GgModal>
  );
}

/**
 * Card de um orçamento recebido, dentro da gaveta "All budget requests"
 * (.bq / .bq-head / .bq-meta / .bq-sum / .bq-foot, classes literais do
 * artefato aprovado). Quando o pedido tem `pieces`, mostra também as
 * miniaturas 3D das peças (.bq-prev, ver BudgetPiecePreviews acima).
 */
function RequestRow({
  request,
  onDecide,
  onEdit,
}: {
  request: MockBudgetRequest;
  onDecide: (id: string, status: "approved" | "rejected") => void;
  onEdit: (request: MockBudgetRequest) => void;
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
      {request.pieces?.length ? <BudgetPiecePreviews pieces={request.pieces} /> : null}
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
              <button type="button" className="btn btn-sm btn-outline" onClick={() => onEdit(request)}>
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
  const [editing, setEditing] = useState<MockBudgetRequest | null>(null);
  const router = useRouter();
  const [, startTransition] = useTransition();

  function decide(id: string, status: "approved" | "rejected") {
    setItems((current) => current.map((r) => (r.id === id ? { ...r, status } : r)));
    // "test-budget-request" é o registro fictício (sem linha real no banco) — não chama a ação.
    if (id === "test-budget-request") return;
    startTransition(async () => {
      const result = status === "approved" ? await approveBudgetRequest(id) : await rejectBudgetRequest(id);
      if (result.ok) router.refresh();
    });
  }

  function save(id: string, fields: { summary: string; value: number }) {
    setItems((current) => current.map((r) => (r.id === id ? { ...r, ...fields } : r)));
  }

  const pending = items.filter((r) => r.status === "pending");
  const oldest = pending.reduce((max, r) => Math.max(max, daysSince(r.receivedAt)), 0);
  const tone = pending.length === 0 ? "done" : oldest > 7 ? "late" : "approve";
  const sub = pending.length === 0 ? "All caught up" : oldest > 7 ? `Oldest waiting ${oldest} days` : "Awaiting your review";

  return (
    <>
      <BentoTile
        tone={tone}
        icon={DocumentLinesIcon3D}
        icon3d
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
            {items.length === 0 ? (
              <ListEmptyState icon={File} title="No budget requests yet." />
            ) : (
              items.map((request) => (
                <RequestRow key={request.id} request={request} onDecide={decide} onEdit={setEditing} />
              ))
            )}
          </div>
        </div>
      </div>

      {editing ? <EditRequestModal request={editing} onClose={() => setEditing(null)} onSave={save} /> : null}
    </>
  );
}
