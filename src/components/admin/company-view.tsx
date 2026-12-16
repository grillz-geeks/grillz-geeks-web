"use client";

import { useState } from "react";
import { Trash, Plus, CaretUp, CaretDown, UsersThree } from "@phosphor-icons/react/dist/ssr";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import {
  DEFAULT_COLLABORATOR_PERCENTAGE_SINGLE,
  DEFAULT_COLLABORATOR_PERCENTAGE_RECURRENT,
  ORDER_STAGES,
  STAGE_SLA_RECURRENT,
  STAGE_SLA_SINGLE,
  TOOTH_PRICING_RECURRENT,
  TOOTH_PRICING_SINGLE,
  mockCollaborators,
  type OrderSegment,
  type ToothPricingRow,
} from "@/lib/mock/admin";

const CATEGORIES = ["Basic styles", "Simple customs", "Complex customs"];
const INITIAL_PROCESS_STAGES = ORDER_STAGES.filter(
  (s) => s.value !== "delivered" && s.value !== "archived",
);

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

function SaveButton() {
  const [saved, setSaved] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-default"
      style={{ width: "fit-content" }}
      onClick={() => {
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
      }}
    >
      {saved ? "Saved ✓" : "Save changes"}
    </button>
  );
}

/** Dropdown único Single/Recurrent, compartilhado entre Pricing e Process (um só, não um por seção). */
function SegmentSelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: OrderSegment;
  onChange: (v: OrderSegment) => void;
}) {
  return (
    <select
      id={id}
      className="input"
      style={{ width: "fit-content" }}
      value={value}
      onChange={(e) => onChange(e.target.value as OrderSegment)}
    >
      <option value="single">Single</option>
      <option value="recurrent">Recurrent</option>
    </select>
  );
}

function PricingTable({
  rows,
  onChange,
}: {
  rows: ToothPricingRow[];
  onChange: (rows: ToothPricingRow[]) => void;
}) {
  function update(id: string, patch: Partial<ToothPricingRow>) {
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  function addRow(category: string) {
    onChange([
      ...rows,
      { id: newId(), category, style: "New style", description: "", price: 0 },
    ]);
  }

  function removeRow(id: string) {
    onChange(rows.filter((r) => r.id !== id));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {CATEGORIES.map((category) => (
        <div key={category} className="card p0 cat-card">
          <div className="cat-head">
            <span className="cat-name">{category}</span>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => addRow(category)}
            >
              <Plus size={14} weight="bold" /> Add style
            </button>
          </div>
          <table className="settings-table">
            <thead>
              <tr>
                <th>Style</th>
                <th>Description</th>
                <th>Price</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows
                .filter((row) => row.category === category)
                .map((row) => (
                  <tr key={row.id}>
                    <td>
                      <input
                        className="input"
                        data-style
                        aria-label={`Style for ${row.style || "row"}`}
                        value={row.style}
                        onChange={(e) => update(row.id, { style: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className="input"
                        data-desc
                        aria-label={`Description for ${row.style}`}
                        value={row.description}
                        onChange={(e) => update(row.id, { description: e.target.value })}
                      />
                    </td>
                    <td className="price-cell">
                      {row.priceMax != null ? (
                        <div
                          className="price-range"
                          style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}
                        >
                          <input
                            className="input price-in"
                            type="number"
                            aria-label={`Minimum price for ${row.style}`}
                            value={row.price}
                            onChange={(e) => update(row.id, { price: Number(e.target.value) || 0 })}
                          />
                          <span className="muted">–</span>
                          <input
                            className="input price-in"
                            type="number"
                            aria-label={`Maximum price for ${row.style}`}
                            value={row.priceMax}
                            onChange={(e) => update(row.id, { priceMax: Number(e.target.value) || 0 })}
                          />
                        </div>
                      ) : (
                        <input
                          className="input price-in"
                          type="number"
                          aria-label={`Price for ${row.style}`}
                          value={row.price}
                          onChange={(e) => update(row.id, { price: Number(e.target.value) || 0 })}
                        />
                      )}
                    </td>
                    <td className="row-acts">
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        aria-label={`Delete ${row.style || "style"}`}
                        onClick={() => removeRow(row.id)}
                      >
                        <Trash size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ))}
      <SaveButton />
    </div>
  );
}

function CollaboratorPercentTab() {
  const [defaultSingle, setDefaultSingle] = useState(DEFAULT_COLLABORATOR_PERCENTAGE_SINGLE);
  const [defaultRecurrent, setDefaultRecurrent] = useState(DEFAULT_COLLABORATOR_PERCENTAGE_RECURRENT);
  const [overridesSingle, setOverridesSingle] = useState<Record<string, number | null>>(
    Object.fromEntries(mockCollaborators.map((c) => [c.id, c.percentageSingle])),
  );
  const [overridesRecurrent, setOverridesRecurrent] = useState<Record<string, number | null>>(
    Object.fromEntries(mockCollaborators.map((c) => [c.id, c.percentageRecurrent])),
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <div style={{ maxWidth: 260 }}>
          <label className="label" htmlFor="company-default-pct-single" style={{ display: "block", marginBottom: 6 }}>
            Default % — Single orders
          </label>
          <input
            id="company-default-pct-single"
            className="input"
            type="number"
            value={defaultSingle}
            onChange={(e) => setDefaultSingle(Number(e.target.value) || 0)}
          />
        </div>
        <div style={{ maxWidth: 260 }}>
          <label className="label" htmlFor="company-default-pct-recurrent" style={{ display: "block", marginBottom: 6 }}>
            Default % — Recurrent orders
          </label>
          <input
            id="company-default-pct-recurrent"
            className="input"
            type="number"
            value={defaultRecurrent}
            onChange={(e) => setDefaultRecurrent(Number(e.target.value) || 0)}
          />
        </div>
      </div>
      <div className="card p0">
        <table className="settings-table">
          <thead>
            <tr>
              <th>Collaborator</th>
              <th>Email</th>
              <th>% Single</th>
              <th>% Recurrent</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {mockCollaborators.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 0 }}>
                  <ListEmptyState icon={UsersThree} title="No collaborators yet." />
                </td>
              </tr>
            ) : (
              mockCollaborators.map((collaborator) => {
                const overrideSingle = overridesSingle[collaborator.id];
                const overrideRecurrent = overridesRecurrent[collaborator.id];
                const effectiveSingle = overrideSingle ?? defaultSingle;
                const effectiveRecurrent = overrideRecurrent ?? defaultRecurrent;
                const usingDefault = overrideSingle == null && overrideRecurrent == null;
                return (
                  <tr key={collaborator.id}>
                    <td style={{ fontWeight: 600 }}>{collaborator.name}</td>
                    <td className="muted">{collaborator.email}</td>
                    <td className="price-cell">
                      <input
                        className="input price-in"
                        type="number"
                        aria-label={`Single percentage for ${collaborator.name}`}
                        value={effectiveSingle}
                        onChange={(e) =>
                          setOverridesSingle((current) => ({
                            ...current,
                            [collaborator.id]: Number(e.target.value) || 0,
                          }))
                        }
                      />
                    </td>
                    <td className="price-cell">
                      <input
                        className="input price-in"
                        type="number"
                        aria-label={`Recurrent percentage for ${collaborator.name}`}
                        value={effectiveRecurrent}
                        onChange={(e) =>
                          setOverridesRecurrent((current) => ({
                            ...current,
                            [collaborator.id]: Number(e.target.value) || 0,
                          }))
                        }
                      />
                    </td>
                    <td className="row-acts">
                      {usingDefault ? (
                        <span className="muted" style={{ fontSize: 12 }}>Using default</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          onClick={() => {
                            setOverridesSingle((current) => ({ ...current, [collaborator.id]: null }));
                            setOverridesRecurrent((current) => ({ ...current, [collaborator.id]: null }));
                          }}
                        >
                          Reset to default
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ fontSize: 12 }}>This feeds the Team payouts section in Invoices.</p>
      <SaveButton />
    </div>
  );
}

type ProcessStageRow = { id: string; label: string; sla: string };

function ProcessTable({
  rows,
  onChange,
}: {
  rows: ProcessStageRow[];
  onChange: (rows: ProcessStageRow[]) => void;
}) {
  function updateSla(id: string, sla: string) {
    onChange(rows.map((r) => (r.id === id ? { ...r, sla } : r)));
  }

  function updateLabel(id: string, label: string) {
    onChange(rows.map((r) => (r.id === id ? { ...r, label } : r)));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function addStage() {
    onChange([...rows, { id: newId(), label: "New stage", sla: "" }]);
  }

  function removeStage(id: string) {
    onChange(rows.filter((r) => r.id !== id));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="card p0">
        <table className="settings-table">
          <thead>
            <tr>
              <th>Stage</th>
              <th>SLA</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((stage, index) => (
              <tr key={stage.id}>
                <td>
                  <input
                    className="input"
                    aria-label={`Stage name for ${stage.label}`}
                    value={stage.label}
                    onChange={(e) => updateLabel(stage.id, e.target.value)}
                  />
                </td>
                <td>
                  <input
                    className="input"
                    aria-label={`SLA for ${stage.label}`}
                    value={stage.sla}
                    onChange={(e) => updateSla(stage.id, e.target.value)}
                  />
                </td>
                <td className="row-acts">
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    aria-label={`Move ${stage.label} up`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <CaretUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    aria-label={`Move ${stage.label} down`}
                    disabled={index === rows.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <CaretDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    aria-label={`Delete ${stage.label}`}
                    onClick={() => removeStage(stage.id)}
                  >
                    <Trash size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="btn btn-sm btn-ghost" style={{ width: "fit-content" }} onClick={addStage}>
        <Plus size={14} weight="bold" /> Add stage
      </button>
      <SaveButton />
    </div>
  );
}

function toProcessRows(sla: Record<string, string>): ProcessStageRow[] {
  return INITIAL_PROCESS_STAGES.map((stage) => ({
    id: stage.value,
    label: stage.label,
    sla: sla[stage.value] ?? "",
  }));
}

/**
 * Company — markup e classes literais do artefato Admin aprovado:
 * Pricing e Process são dois cartões (.card) sempre visíveis, cada um com
 * eyebrow "[ 01 ]"/"[ 02 ]" + .sec-title. O dropdown de segmento
 * (Single/Recurrent) é ÚNICO — fica no cabeçalho da página, não um por
 * seção — e controla Pricing e Process ao mesmo tempo (pedido da Thais:
 * trocar os dois segment control por um só dropdown). Collaborator % é
 * uma terceira seção independente do dropdown de segmento.
 */
export function CompanyView() {
  const [segment, setSegment] = useState<OrderSegment>("single");

  const [pricingSingle, setPricingSingle] = useState(TOOTH_PRICING_SINGLE);
  const [pricingRecurrent, setPricingRecurrent] = useState(TOOTH_PRICING_RECURRENT);

  const [processSingle, setProcessSingle] = useState(() => toProcessRows(STAGE_SLA_SINGLE));
  const [processRecurrent, setProcessRecurrent] = useState(() => toProcessRows(STAGE_SLA_RECURRENT));

  return (
    <>
      <div className="sec-head sh-row">
        <div>
          <h1 className="page-title">Company</h1>
          <p className="muted">Pricing and process settings used across the platform.</p>
        </div>
        <div className="field" style={{ width: "fit-content" }}>
          <label className="label" htmlFor="company-segment">
            Segment
          </label>
          <SegmentSelect id="company-segment" value={segment} onChange={setSegment} />
        </div>
      </div>

      <section className="card">
        <div className="sec-head">
          <span className="eyebrow">[ 01 ]</span>
          <h2 className="sec-title">Pricing</h2>
        </div>
        {segment === "single" ? (
          <PricingTable rows={pricingSingle} onChange={setPricingSingle} />
        ) : (
          <PricingTable rows={pricingRecurrent} onChange={setPricingRecurrent} />
        )}
      </section>

      <section className="card">
        <div className="sec-head">
          <span className="eyebrow">[ 02 ]</span>
          <h2 className="sec-title">Process</h2>
        </div>
        {segment === "single" ? (
          <ProcessTable rows={processSingle} onChange={setProcessSingle} />
        ) : (
          <ProcessTable rows={processRecurrent} onChange={setProcessRecurrent} />
        )}
      </section>

      <section className="card">
        <div className="sec-head sh-row">
          <div>
            <span className="eyebrow">[ 03 ]</span>
            <h2 className="sec-title">Collaborator %</h2>
          </div>
        </div>
        <CollaboratorPercentTab />
      </section>
    </>
  );
}
