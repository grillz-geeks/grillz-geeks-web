"use client";

import { useState } from "react";
import { collaboratorPercentage, mockCollaborators, type OrderSegment } from "@/lib/mock/admin";

const PCT_REASONS = ["", "Urgent", "Rework", "Special deal", "Other"];

/**
 * Atribuição de colaborador — markup e classes literais do artefato
 * (.field / .input / .text-link). A % de perfil agora é separada por
 * segmento (single/recurrent) do próprio pedido, igual ao artefato
 * (ver Company → Pricing → Collaborator %).
 */
export function OrderAssignmentCard({
  collaboratorId,
  collaboratorPercentage: initialPercentage,
  segment,
  disabled,
  badge,
  onSaved,
}: {
  collaboratorId: string | null;
  collaboratorPercentage: number | null;
  /** Segmento do pedido — decide qual % de perfil (single/recurrent) o colaborador usa. */
  segment: OrderSegment;
  /** Desabilitado quando o pedido já tem uma divisão por dente salva (ver OrderSplitCard). */
  disabled?: boolean;
  /** "Awaiting acceptance" / "Accepted" ao lado do título — ver acceptBadge no artefato. */
  badge?: React.ReactNode;
  onSaved?: (collaboratorId: string | null, percentage: number | null) => void;
}) {
  const [selectedId, setSelectedId] = useState(collaboratorId ?? "");
  const [percentage, setPercentage] = useState(initialPercentage?.toString() ?? "");
  const [reason, setReason] = useState("");
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  const selectedCollaborator = mockCollaborators.find((c) => c.id === selectedId) ?? null;
  const profilePercentage = selectedCollaborator ? collaboratorPercentage(selectedCollaborator, segment) : null;
  const isCustom = profilePercentage !== null && percentage !== "" && Number(percentage) !== profilePercentage;

  function handleSelect(id: string) {
    setSelectedId(id);
    setSaved(false);
    setDirty(true);
    if (id) {
      const collaborator = mockCollaborators.find((c) => c.id === id);
      if (collaborator) setPercentage(String(collaboratorPercentage(collaborator, segment)));
      setReason("");
    }
  }

  function handleSave() {
    if (selectedId && !percentage) {
      setError(true);
      return;
    }
    setError(false);
    // Dados fictícios — não salva nada de verdade ainda.
    setSaved(true);
    setDirty(false);
    setTimeout(() => setSaved(false), 1500);
    onSaved?.(selectedId || null, selectedId && percentage ? Number(percentage) : null);
  }

  return (
    <div className="card">
      <div className="card-header" style={{ flexDirection: "row", alignItems: "center" }}>
        <p className="card-title">Assignment</p>
        {badge ? <span style={{ marginLeft: 8 }}>{badge}</span> : null}
      </div>

      <div className="field" style={{ maxWidth: 260 }}>
        <label className="label" htmlFor="order-collaborator">
          Employee
        </label>
        <select
          id="order-collaborator"
          className="input"
          value={selectedId}
          disabled={disabled}
          onChange={(e) => handleSelect(e.target.value)}
        >
          <option value="">— None —</option>
          {mockCollaborators.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {selectedId ? (
        <div className="field" style={{ maxWidth: 420 }}>
          <label className="label" htmlFor="order-collaborator-percentage">% for employee on this project</label>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <input
              id="order-collaborator-percentage"
              className="input"
              type="number"
              min={0}
              max={100}
              step={1}
              style={{ width: 100, textAlign: "center" }}
              value={percentage}
              onChange={(e) => {
                setPercentage(e.target.value);
                setSaved(false);
                setDirty(true);
              }}
            />
            <select
              className="input"
              style={{ width: 180 }}
              aria-label="Reason"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setDirty(true);
              }}
            >
              {PCT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r || "Reason (optional)"}
                </option>
              ))}
            </select>
          </div>
          {profilePercentage !== null ? (
            <p className="text-xs muted" style={{ marginTop: 6 }}>
              {isCustom ? (
                <>
                  <b style={{ color: "var(--navy)" }}>Custom for this project</b> · profile % is {profilePercentage}%
                  {" · "}
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => {
                      setPercentage(String(profilePercentage));
                      setReason("");
                      setDirty(true);
                    }}
                  >
                    use profile %
                  </button>
                </>
              ) : (
                `Profile %: ${profilePercentage}%.`
              )}
            </p>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p className="text-xs" style={{ color: "var(--destructive)", marginTop: 6 }}>
          Inform the employee percentage before saving.
        </p>
      ) : null}

      {dirty ? (
        <button type="button" className="btn btn-default" style={{ marginTop: 10, alignSelf: "flex-start" }} onClick={handleSave}>
          {saved ? "Saved ✓" : "Save changes"}
        </button>
      ) : null}
    </div>
  );
}
