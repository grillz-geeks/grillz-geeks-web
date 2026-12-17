"use client";

import { Ruler } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { Badge } from "@/components/platform/badge";
import { GgModal } from "@/components/platform/gg-modal";
import { useGgToast } from "@/components/platform/gg-toast";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { moldImage } from "@/lib/mock/measurements";
import type { MeasurementProfile } from "@/lib/mock/measurements";

function blankProfile(name?: string): MeasurementProfile {
  return { id: `m${Date.now()}`, name: name || "New profile", up: "", lo: "", ht: "", date: "", mold: "None", notes: "", imgs: [] };
}

const MOLD_OPTIONS = ["None", "Kit sent", "Received", "Digital scan"];

/**
 * Editor de perfis de medidas/molde do próprio cliente — porte de
 * `GGX.measEditor` do artefato. Ainda não salva de verdade (só estado
 * local aqui), reutilizável nos próximos pedidos quando ligarmos ao
 * banco.
 */
export function MeasurementsEditor({ initialProfiles }: { initialProfiles: MeasurementProfile[] }) {
  const [profiles, setProfiles] = useState<MeasurementProfile[]>(() => initialProfiles.map((p) => ({ ...p, imgs: [...p.imgs] })));
  const [selectedId, setSelectedId] = useState<string>(initialProfiles[0]?.id ?? "__new");
  const [isNew, setIsNew] = useState(profiles.length === 0);
  const [draft, setDraft] = useState<MeasurementProfile>(() => (initialProfiles[0] ? { ...initialProfiles[0], imgs: [...initialProfiles[0].imgs] } : blankProfile()));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const sampleSeq = useRef(0);
  const { toast, toastNode } = useGgToast();

  const saved = profiles.find((p) => p.id === selectedId);
  const dirty = isNew || JSON.stringify(draft) !== JSON.stringify(saved);

  function selectProfile(id: string) {
    setSelectedId(id);
    if (id === "__new") {
      setIsNew(true);
      setDraft(blankProfile());
    } else {
      const profile = profiles.find((p) => p.id === id);
      if (profile) {
        setIsNew(false);
        setDraft({ ...profile, imgs: [...profile.imgs] });
      }
    }
  }

  function handleSave() {
    const name = draft.name.trim() || `Profile ${profiles.length + 1}`;
    const toSave = { ...draft, name };
    if (isNew) {
      setProfiles((prev) => [...prev, toSave]);
      setSelectedId(toSave.id);
      setIsNew(false);
    } else {
      setProfiles((prev) => prev.map((p) => (p.id === toSave.id ? toSave : p)));
    }
    setDraft(toSave);
    toast("Saved. Available for new orders.");
  }

  function handleCancel() {
    if (isNew) {
      const first = profiles[0];
      if (first) {
        setSelectedId(first.id);
        setIsNew(false);
        setDraft({ ...first, imgs: [...first.imgs] });
      }
    } else if (saved) {
      setDraft({ ...saved, imgs: [...saved.imgs] });
    }
  }

  function handleDelete() {
    const remaining = profiles.filter((p) => p.id !== selectedId);
    setProfiles(remaining);
    setConfirmDelete(false);
    toast("Profile deleted.");
    const next = remaining[0];
    if (next) {
      setSelectedId(next.id);
      setDraft({ ...next, imgs: [...next.imgs] });
    } else {
      setSelectedId("__new");
      setIsNew(true);
      setDraft(blankProfile());
    }
  }

  function addSampleImage() {
    const i = sampleSeq.current++;
    setDraft((prev) => ({ ...prev, imgs: [...prev.imgs, { src: moldImage(i), name: `mold-${i + 1}.jpg` }] }));
  }

  function addFileImage(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, imgs: [...prev.imgs, { src: String(reader.result), name: file.name }] }));
    };
    reader.readAsDataURL(file);
  }

  function removeImage(index: number) {
    setDraft((prev) => ({ ...prev, imgs: prev.imgs.filter((_, i) => i !== index) }));
  }

  if (profiles.length === 0 && !isNew) {
    return (
      <ListEmptyState icon={Ruler} title="No measurements recorded yet.">
        <button type="button" className="btn btn-default" onClick={() => selectProfile("__new")}>
          Add measurements
        </button>
      </ListEmptyState>
    );
  }

  return (
    <div className="card">
      <div className="card-header" style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <p className="card-title">Measurements &amp; mold</p>
        {profiles.length ? (
          <Badge variant="outline" tone="done">
            Reusable on new orders
          </Badge>
        ) : null}
      </div>

      <div className="me-bar">
        <div className="fld" style={{ flex: 1, margin: 0 }}>
          <label htmlFor="me-profile">Profile</label>
          <select id="me-profile" value={selectedId} onChange={(e) => selectProfile(e.target.value)}>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
            {isNew ? <option value="__new">New profile (unsaved)</option> : null}
          </select>
        </div>
        <button type="button" className="btn btn-outline" onClick={() => selectProfile("__new")}>
          + New profile
        </button>
        {profiles.length > 1 && !isNew ? (
          <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(true)}>
            Delete
          </button>
        ) : null}
      </div>

      <div className="fld">
        <label htmlFor="me-name">Profile name</label>
        <input id="me-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
      </div>
      <div className="fld-2">
        <div className="fld">
          <label htmlFor="me-up">Upper arch width (mm)</label>
          <input id="me-up" type="number" value={draft.up} onChange={(e) => setDraft({ ...draft, up: e.target.value })} />
        </div>
        <div className="fld">
          <label htmlFor="me-lo">Lower arch width (mm)</label>
          <input id="me-lo" type="number" value={draft.lo} onChange={(e) => setDraft({ ...draft, lo: e.target.value })} />
        </div>
      </div>
      <div className="fld-2">
        <div className="fld">
          <label htmlFor="me-ht">Front tooth height (mm)</label>
          <input id="me-ht" type="number" value={draft.ht} onChange={(e) => setDraft({ ...draft, ht: e.target.value })} />
        </div>
        <div className="fld">
          <label htmlFor="me-date">Impression date</label>
          <input id="me-date" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
        </div>
      </div>
      <div className="fld-2">
        <div className="fld">
          <label htmlFor="me-mold">Mold status</label>
          <select id="me-mold" value={draft.mold} onChange={(e) => setDraft({ ...draft, mold: e.target.value })}>
            {MOLD_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
        <div className="fld">
          <label htmlFor="me-notes">Notes</label>
          <input id="me-notes" value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
        </div>
      </div>

      <div className="fld">
        <label>Mold images</label>
        <div className="mold-grid">
          {draft.imgs.map((img, i) => (
            <figure key={img.name + i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt="" />
              <figcaption>{img.name}</figcaption>
              <button type="button" aria-label="Remove" onClick={() => removeImage(i)}>
                ×
              </button>
            </figure>
          ))}
          <label className="mold-add">
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) addFileImage(file);
                e.target.value = "";
              }}
            />
            + Attach image
          </label>
          <button type="button" className="mold-add" onClick={addSampleImage}>
            + Add sample
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        {dirty ? (
          <button type="button" className="btn btn-default" onClick={handleSave}>
            Save
          </button>
        ) : null}
        {dirty ? (
          <button type="button" className="btn btn-ghost" onClick={handleCancel}>
            Discard changes
          </button>
        ) : null}
      </div>

      {confirmDelete ? (
        <GgModal onClose={() => setConfirmDelete(false)}>
          <h3>Delete &ldquo;{saved?.name}&rdquo;?</h3>
          <p className="text-sm muted">Orders already using this profile keep their copy.</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
            <button type="button" className="btn btn-outline" onClick={() => setConfirmDelete(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-default" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </GgModal>
      ) : null}

      {toastNode}
    </div>
  );
}
