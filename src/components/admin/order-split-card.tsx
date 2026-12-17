"use client";

import { useState } from "react";
import { Trash } from "@phosphor-icons/react/dist/ssr";
import { collaboratorPercentage, mockCollaborators, type MockOrder } from "@/lib/mock/admin";
import { briefOf } from "@/lib/mock/order-brief";
import { teethLoadOf } from "@/lib/mock/collaborator-load";

export type SplitPart = { collaboratorId: string; teeth: number; percentage: number | null };
type Draft = { collaboratorId: string; teeth: string; percentage: string };

/**
 * Divisão do pedido por dente entre colaboradores — porte de `splitCard`
 * do artefato. Só o admin vê este card (atribuído na visão de head).
 * Dados fictícios — a divisão só fica na tela, não é salva de verdade.
 */
export function OrderSplitCard({
  order,
  currentCollaboratorId,
  parts,
  onSave,
  onClear,
}: {
  order: MockOrder;
  currentCollaboratorId: string | null;
  parts: SplitPart[] | null;
  onSave: (parts: SplitPart[]) => void;
  onClear: () => void;
}) {
  const totalTeeth = briefOf(order).teeth;
  const [draft, setDraft] = useState<Draft[] | null>(
    parts && parts.length ? parts.map((p) => ({ collaboratorId: p.collaboratorId, teeth: String(p.teeth), percentage: p.percentage == null ? "" : String(p.percentage) })) : null,
  );

  function start() {
    const half = Math.ceil(totalTeeth / 2);
    setDraft([
      { collaboratorId: currentCollaboratorId ?? "", teeth: String(half), percentage: "" },
      { collaboratorId: "", teeth: String(totalTeeth - half), percentage: "" },
    ]);
  }

  if (!draft) {
    return (
      <div className="card" id="x-split">
        <div className="card-header">
          <p className="card-title">Split by teeth</p>
          <p className="card-description">Share this order between designers. Each one is measured, and paid, only by their own teeth.</p>
        </div>
        <p className="text-sm muted" style={{ margin: "8px 0 0" }}>
          One designer does the whole order ({totalTeeth} teeth). Split it when it is too big for one person.
        </p>
        <button type="button" className="btn btn-outline" style={{ marginTop: 12, width: "fit-content" }} onClick={start}>
          Split this order
        </button>
      </div>
    );
  }

  const sum = draft.reduce((a, x) => a + (Number(x.teeth) || 0), 0);
  const cids = draft.map((x) => x.collaboratorId);
  const ok = draft.length >= 2 && sum === totalTeeth && cids.every((c) => c) && cids.every((c, i) => cids.indexOf(c) === i);

  function updateRow(i: number, patch: Partial<Draft>) {
    setDraft((prev) => prev && prev.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }

  function removeRow(i: number) {
    setDraft((prev) => {
      const next = prev ? prev.filter((_, idx) => idx !== i) : null;
      return next && next.length ? next : null;
    });
  }

  function addRow() {
    setDraft((prev) => {
      if (!prev) return prev;
      const assigned = prev.reduce((a, x) => a + (Number(x.teeth) || 0), 0);
      return [...prev, { collaboratorId: "", teeth: String(Math.max(1, totalTeeth - assigned)), percentage: "" }];
    });
  }

  function save() {
    if (!draft) return;
    const result: SplitPart[] = draft.map((x) => {
      const collaborator = mockCollaborators.find((c) => c.id === x.collaboratorId);
      const pct = x.percentage === "" ? (collaborator ? collaboratorPercentage(collaborator, order.segment) : null) : Number(x.percentage);
      return { collaboratorId: x.collaboratorId, teeth: Number(x.teeth), percentage: pct };
    });
    onSave(result);
  }

  return (
    <div className="card" id="x-split">
      <div className="card-header">
        <p className="card-title">Split by teeth</p>
        <p className="card-description">Share this order between designers. Each one is measured, and paid, only by their own teeth.</p>
      </div>

      {draft.map((row, i) => {
        const collaborator = row.collaboratorId ? mockCollaborators.find((c) => c.id === row.collaboratorId) ?? null : null;
        const add = Number(row.teeth) || 0;
        const load = collaborator ? teethLoadOf(collaborator) : null;
        const prevTeeth = collaborator && collaborator.id === currentCollaboratorId && !parts ? totalTeeth : 0;
        const after = load ? load.teeth - prevTeeth + add : 0;
        const warn = load && after > load.capacity;
        const profilePct = collaborator ? collaboratorPercentage(collaborator, order.segment) : null;
        const isCustom = collaborator && row.percentage !== "" && Number(row.percentage) !== profilePct;
        return (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 10 }}>
            <select
              className="input"
              style={{ maxWidth: 220 }}
              value={row.collaboratorId}
              onChange={(e) => updateRow(i, { collaboratorId: e.target.value, percentage: "" })}
            >
              <option value="">Designer…</option>
              {mockCollaborators.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              className="input"
              type="number"
              min={1}
              max={totalTeeth}
              value={row.teeth}
              onChange={(e) => updateRow(i, { teeth: e.target.value })}
              style={{ width: 90, textAlign: "center" }}
              aria-label="Teeth"
            />
            <span className="text-sm muted">teeth</span>
            <input
              className="input"
              type="number"
              min={0}
              max={100}
              value={row.percentage}
              onChange={(e) => updateRow(i, { percentage: e.target.value })}
              style={{ width: 80, textAlign: "center" }}
              aria-label="Percent"
            />
            <span className="text-sm muted">%</span>
            {isCustom ? (
              <span className="text-xs" style={{ color: "var(--navy)", fontWeight: 600 }}>
                custom · profile {profilePct}%
              </span>
            ) : null}
            {warn ? (
              <span className="wl-chip over">
                over capacity · {after} / {load!.capacity}
              </span>
            ) : load ? (
              <span className="text-xs muted">
                {after} / {load.capacity} after
              </span>
            ) : null}
            <button type="button" className="btn btn-ghost btn-icon" aria-label="Remove part" onClick={() => removeRow(i)}>
              <Trash className="icon" />
            </button>
          </div>
        );
      })}

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 14 }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={addRow}>
          Add part
        </button>
        <span className="text-sm" style={{ fontWeight: 600, color: sum === totalTeeth ? "var(--navy)" : "#b3361f" }}>
          {sum} / {totalTeeth} teeth assigned
          {sum !== totalTeeth ? ` · ${totalTeeth - sum > 0 ? `${totalTeeth - sum} left` : `${sum - totalTeeth} too many`}` : ""}
        </span>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button type="button" className="btn btn-default" disabled={!ok} onClick={save}>
          Save split
        </button>
        {parts && parts.length ? (
          <button type="button" className="btn btn-outline" onClick={() => { setDraft(null); onClear(); }}>
            Remove split
          </button>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
