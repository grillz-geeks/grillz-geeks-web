"use client";

import { useState } from "react";
import {
  DEFAULT_COLLABORATOR_PERCENTAGE,
  ORDER_STAGES,
  STAGE_SLA_RECURRENT,
  STAGE_SLA_SINGLE,
  TOOTH_PRICING_RECURRENT,
  TOOTH_PRICING_SINGLE,
  mockCollaborators,
  type ToothPricingRow,
} from "@/lib/mock/admin";

const CATEGORIES = ["Basic styles", "Simple customs", "Complex customs"];
const PROCESS_STAGES = ORDER_STAGES.filter(
  (s) => s.value !== "delivered" && s.value !== "archived",
);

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

/** Sub-abas Single/Recurrent(/Collaborator %) — pílula pequena (.th-tabs). */
function SubTabs<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="th-tabs" style={{ marginBottom: 16 }}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={opt.value === value ? "on" : ""}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function PricingTable({ rows }: { rows: ToothPricingRow[] }) {
  const [prices, setPrices] = useState(rows);

  function update(id: string, patch: Partial<ToothPricingRow>) {
    setPrices((current) => current.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {CATEGORIES.map((category) => (
        <div key={category} className="card p0 cat-card">
          <div className="cat-head">
            <span className="cat-name">{category}</span>
          </div>
          <table className="settings-table">
            <thead>
              <tr>
                <th>Style</th>
                <th>Description</th>
                <th>Price per tooth</th>
              </tr>
            </thead>
            <tbody>
              {prices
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
  const [defaultPct, setDefaultPct] = useState(DEFAULT_COLLABORATOR_PERCENTAGE);
  const [overrides, setOverrides] = useState<Record<string, number | null>>(
    Object.fromEntries(mockCollaborators.map((c) => [c.id, c.percentage])),
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ maxWidth: 320 }}>
        <label className="muted" htmlFor="company-default-pct" style={{ display: "block", fontSize: 13, marginBottom: 6 }}>
          Default percentage (applies unless overridden below)
        </label>
        <input
          id="company-default-pct"
          className="input"
          type="number"
          value={defaultPct}
          onChange={(e) => setDefaultPct(Number(e.target.value) || 0)}
        />
      </div>
      <div className="card p0">
        <table className="settings-table">
          <thead>
            <tr>
              <th>Collaborator</th>
              <th>Email</th>
              <th>% received</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {mockCollaborators.map((collaborator) => {
              const override = overrides[collaborator.id];
              const effective = override ?? defaultPct;
              return (
                <tr key={collaborator.id}>
                  <td style={{ fontWeight: 600 }}>{collaborator.name}</td>
                  <td className="muted">{collaborator.email}</td>
                  <td className="price-cell">
                    <input
                      className="input price-in"
                      type="number"
                      aria-label={`Percentage for ${collaborator.name}`}
                      value={effective}
                      onChange={(e) =>
                        setOverrides((current) => ({
                          ...current,
                          [collaborator.id]: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </td>
                  <td className="row-acts">
                    {override != null ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() =>
                          setOverrides((current) => ({ ...current, [collaborator.id]: null }))
                        }
                      >
                        Reset to default
                      </button>
                    ) : (
                      <span className="muted" style={{ fontSize: 12 }}>Using default</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ fontSize: 12 }}>This feeds the Team payouts section in Invoices.</p>
      <SaveButton />
    </div>
  );
}

function ProcessTable({ sla }: { sla: Record<string, string> }) {
  const [rows, setRows] = useState(sla);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="card p0">
        <table className="settings-table">
          <thead>
            <tr>
              <th>Stage</th>
              <th>SLA</th>
            </tr>
          </thead>
          <tbody>
            {PROCESS_STAGES.map((stage) => (
              <tr key={stage.value}>
                <td style={{ fontWeight: 600 }}>{stage.label}</td>
                <td>
                  <input
                    className="input"
                    aria-label={`SLA for ${stage.label}`}
                    value={rows[stage.value] ?? ""}
                    onChange={(e) =>
                      setRows((current) => ({ ...current, [stage.value]: e.target.value }))
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SaveButton />
    </div>
  );
}

type PricingTab = "single" | "recurrent" | "collaborators";
type ProcessTab = "single" | "recurrent";

/**
 * Company — markup e classes literais do artefato Admin aprovado
 * (.page-title / .tabs-list / .th-tabs / .card.p0.cat-card / .cat-head
 * / .settings-table / .price-range, ver admin-theme.css).
 */
export function CompanyView() {
  const [section, setSection] = useState<"pricing" | "process">("pricing");
  const [pricingTab, setPricingTab] = useState<PricingTab>("single");
  const [processTab, setProcessTab] = useState<ProcessTab>("single");

  return (
    <>
      <div>
        <h1 className="page-title">Company</h1>
        <p className="muted">Pricing and process settings used across the platform.</p>
      </div>

      <div className="tabs-list">
        <button
          type="button"
          className={`tabs-trigger${section === "pricing" ? " active" : ""}`}
          onClick={() => setSection("pricing")}
        >
          Pricing
        </button>
        <button
          type="button"
          className={`tabs-trigger${section === "process" ? " active" : ""}`}
          onClick={() => setSection("process")}
        >
          Process
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        {section === "pricing" ? (
          <>
            <SubTabs
              value={pricingTab}
              onChange={setPricingTab}
              options={[
                { value: "single", label: "Single" },
                { value: "recurrent", label: "Recurrent" },
                { value: "collaborators", label: "Collaborator %" },
              ]}
            />
            {pricingTab === "single" ? <PricingTable rows={TOOTH_PRICING_SINGLE} /> : null}
            {pricingTab === "recurrent" ? <PricingTable rows={TOOTH_PRICING_RECURRENT} /> : null}
            {pricingTab === "collaborators" ? <CollaboratorPercentTab /> : null}
          </>
        ) : (
          <>
            <SubTabs
              value={processTab}
              onChange={setProcessTab}
              options={[
                { value: "single", label: "Single" },
                { value: "recurrent", label: "Recurrent" },
              ]}
            />
            {processTab === "single" ? <ProcessTable sla={STAGE_SLA_SINGLE} /> : null}
            {processTab === "recurrent" ? <ProcessTable sla={STAGE_SLA_RECURRENT} /> : null}
          </>
        )}
      </div>
    </>
  );
}
