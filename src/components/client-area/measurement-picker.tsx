"use client";

/**
 * Card "Measurements & mold" do passo "References" do fluxo New order —
 * porte simplificado de `drawM()` (função local de `renderNewProject`
 * no artefato): escolher um perfil já salvo ou preencher medidas novas
 * só para este projeto. Reaproveita os perfis fictícios de
 * measurements-editor.tsx (Dados da conta) em vez de duplicar dados.
 */
import { useState } from "react";
import { defaultMeasurementProfiles } from "@/lib/mock/measurements";

const MOLD_OPTIONS = ["None", "Kit sent", "Received", "Digital scan"];

export function MeasurementPicker({ selectedId, onSelect }: { selectedId: string | null; onSelect: (id: string | null) => void }) {
  const [draft, setDraft] = useState({ up: "", lo: "", ht: "", mold: "None", save: false, name: "" });
  const choice = selectedId ?? defaultMeasurementProfiles[0]?.id ?? "__new";
  const profile = defaultMeasurementProfiles.find((p) => p.id === choice);

  return (
    <div className="card">
      <div className="card-header">
        <p className="card-title">Measurements &amp; mold</p>
        <p className="card-description">Reuse a profile we already have, or add new measurements just for this project.</p>
      </div>
      <div className="fld" style={{ margin: 0, maxWidth: 360 }}>
        <label htmlFor="np-measurements-profile">Profile</label>
        <select id="np-measurements-profile" value={choice} onChange={(e) => onSelect(e.target.value === "__new" ? "__new" : e.target.value)}>
          {defaultMeasurementProfiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
          <option value="__new">+ Add new measurements for this project</option>
        </select>
      </div>

      {profile ? (
        <dl className="detail-grid" style={{ marginTop: 12 }}>
          <div>
            <dt>Upper arch</dt>
            <dd>{profile.up} mm</dd>
          </div>
          <div>
            <dt>Lower arch</dt>
            <dd>{profile.lo} mm</dd>
          </div>
          <div>
            <dt>Front tooth height</dt>
            <dd>{profile.ht} mm</dd>
          </div>
          <div>
            <dt>Mold</dt>
            <dd>{profile.mold}</dd>
          </div>
        </dl>
      ) : (
        <>
          <div className="fld-2">
            <div className="fld">
              <label htmlFor="np-up">Upper arch width (mm)</label>
              <input id="np-up" type="number" value={draft.up} onChange={(e) => setDraft({ ...draft, up: e.target.value })} />
            </div>
            <div className="fld">
              <label htmlFor="np-lo">Lower arch width (mm)</label>
              <input id="np-lo" type="number" value={draft.lo} onChange={(e) => setDraft({ ...draft, lo: e.target.value })} />
            </div>
          </div>
          <div className="fld-2">
            <div className="fld">
              <label htmlFor="np-ht">Front tooth height (mm)</label>
              <input id="np-ht" type="number" value={draft.ht} onChange={(e) => setDraft({ ...draft, ht: e.target.value })} />
            </div>
            <div className="fld">
              <label htmlFor="np-mold">Mold</label>
              <select id="np-mold" value={draft.mold} onChange={(e) => setDraft({ ...draft, mold: e.target.value })}>
                {MOLD_OPTIONS.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>
          <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12, fontSize: 13.5, fontWeight: 600 }}>
            <input type="checkbox" checked={draft.save} onChange={(e) => setDraft({ ...draft, save: e.target.checked })} />
            Save to my profiles for future projects
          </label>
          {draft.save && (
            <div className="fld">
              <label htmlFor="np-profile-name">Profile name</label>
              <input id="np-profile-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Model — new shoot" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
