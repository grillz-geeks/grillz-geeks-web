"use client";

import { useState } from "react";
import type { MeasurementProfile } from "@/lib/mock/measurements";

/**
 * Escolha de qual perfil de medidas (do cliente) este pedido usa — porte
 * de `measCard` do artefato. Só leitura/seleção aqui; criar ou editar um
 * perfil é feito em Clientes → aba "Measurements & mold".
 */
export function OrderMeasurementsCard({
  clientName,
  profiles,
  onChange,
}: {
  clientName: string;
  profiles: MeasurementProfile[];
  onChange?: (profileId: string) => void;
}) {
  const [selectedId, setSelectedId] = useState(profiles[0]?.id ?? "");
  const profile = profiles.find((p) => p.id === selectedId) ?? profiles[0];
  if (!profile) return null;

  return (
    <div className="card">
      <div className="card-header">
        <p className="card-title">Measurements for this order</p>
        <p className="card-description">Pick which of {clientName}&apos;s saved profiles this order uses.</p>
      </div>

      <div className="fld" style={{ margin: "0 0 12px", maxWidth: 320 }}>
        <select
          className="input"
          aria-label="Measurement profile"
          value={selectedId}
          onChange={(e) => {
            setSelectedId(e.target.value);
            onChange?.(e.target.value);
          }}
        >
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <dl className="detail-grid">
        <div>
          <dt>Upper arch</dt>
          <dd>{profile.up || "—"} mm</dd>
        </div>
        <div>
          <dt>Lower arch</dt>
          <dd>{profile.lo || "—"} mm</dd>
        </div>
        <div>
          <dt>Front tooth height</dt>
          <dd>{profile.ht || "—"} mm</dd>
        </div>
        <div>
          <dt>Mold</dt>
          <dd>
            {profile.mold}
            {profile.date ? ` · ${profile.date}` : ""}
          </dd>
        </div>
      </dl>

      {profile.imgs.length ? (
        <div className="mold-grid" style={{ marginTop: 12 }}>
          {profile.imgs.map((img) => (
            <figure key={img.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt="" />
              <figcaption>{img.name}</figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </div>
  );
}
