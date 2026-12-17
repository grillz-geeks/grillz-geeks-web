"use client";

import { PencilSimple, Trash, UsersThree } from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";
import { ListEmptyState } from "@/components/platform/list-empty-state";

type Teammate = { id: string; email: string };
type RowMode = "view" | "edit" | "confirm-delete";

let seq = 0;

/**
 * Lista de time ainda só local (não salva em lugar nenhum) — serve pra
 * visualizar como a tela fica, até existir a tabela de verdade.
 * Estados por linha (ver/editar/confirmar remoção) — porte do artefato.
 */
export function TeamSection() {
  const [teammates, setTeammates] = useState<Teammate[]>([]);
  const [modeById, setModeById] = useState<Record<string, RowMode>>({});
  const [email, setEmail] = useState("");
  const [editValue, setEditValue] = useState("");

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    seq += 1;
    setTeammates((prev) => [...prev, { id: `t${seq}`, email: email.trim() }]);
    setEmail("");
  }

  function setMode(id: string, mode: RowMode) {
    setModeById((prev) => ({ ...prev, [id]: mode }));
  }

  return (
    <div className="card-content">
      {teammates.length === 0 ? (
        <ListEmptyState icon={UsersThree} title="No teammates added yet." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {teammates.map((teammate) => {
            const mode = modeById[teammate.id] ?? "view";

            if (mode === "edit") {
              return (
                <div
                  key={teammate.id}
                  style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid var(--ring)", borderRadius: 8, padding: 8 }}
                >
                  <input
                    className="input"
                    type="email"
                    defaultValue={teammate.email}
                    onChange={(e) => setEditValue(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-default"
                    onClick={() => {
                      setTeammates((prev) =>
                        prev.map((t) => (t.id === teammate.id ? { ...t, email: (editValue || t.email).trim() || t.email } : t)),
                      );
                      setMode(teammate.id, "view");
                    }}
                  >
                    Save
                  </button>
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => setMode(teammate.id, "view")}>
                    Cancel
                  </button>
                </div>
              );
            }

            if (mode === "confirm-delete") {
              return (
                <div key={teammate.id} className="confirm-row">
                  <span className="msg">
                    Remove <strong>{teammate.email}</strong> from the team?
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-default"
                    style={{ background: "var(--destructive)" }}
                    onClick={() => setTeammates((prev) => prev.filter((t) => t.id !== teammate.id))}
                  >
                    Remove
                  </button>
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => setMode(teammate.id, "view")}>
                    Cancel
                  </button>
                </div>
              );
            }

            return (
              <div
                key={teammate.id}
                className="text-sm"
                style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid var(--border)", borderRadius: 8, padding: 8 }}
              >
                <span className="avatar">{teammate.email.slice(0, 2).toUpperCase()}</span>
                <span style={{ flex: 1 }}>{teammate.email}</span>
                <button
                  type="button"
                  className="btn btn-icon btn-ghost"
                  title="Edit"
                  onClick={() => {
                    setEditValue(teammate.email);
                    setMode(teammate.id, "edit");
                  }}
                >
                  <PencilSimple className="icon" />
                </button>
                <button
                  type="button"
                  className="btn btn-icon btn-ghost"
                  title="Remove"
                  onClick={() => setMode(teammate.id, "confirm-delete")}
                >
                  <Trash className="icon" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleAdd} style={{ display: "flex", gap: 8, marginTop: teammates.length === 0 ? 0 : 12 }}>
        <input
          className="input"
          type="email"
          placeholder="teammate@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="btn btn-outline">
          Add
        </button>
      </form>
    </div>
  );
}
