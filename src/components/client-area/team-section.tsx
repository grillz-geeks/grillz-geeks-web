"use client";

import { PencilSimple, Trash, UsersThree } from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { addTeamMember, removeTeamMember, updateTeamMember, type TeamMember } from "@/lib/account/account-actions";

type RowMode = "view" | "edit" | "confirm-delete";

export function TeamSection({ initial }: { initial: TeamMember[] }) {
  const [teammates, setTeammates] = useState<TeamMember[]>(initial);
  const [modeById, setModeById] = useState<Record<string, RowMode>>({});
  const [email, setEmail] = useState("");
  const [editValue, setEditValue] = useState("");

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setEmail("");

    const result = await addTeamMember(trimmed);
    if (result.ok && result.id) {
      setTeammates((prev) => [...prev, { id: result.id!, email: trimmed }]);
    }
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
                    onClick={async () => {
                      const newEmail = (editValue || teammate.email).trim() || teammate.email;
                      const result = await updateTeamMember(teammate.id, newEmail);
                      if (result.ok) {
                        setTeammates((prev) => prev.map((t) => (t.id === teammate.id ? { ...t, email: newEmail } : t)));
                      }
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
                    onClick={async () => {
                      const result = await removeTeamMember(teammate.id);
                      if (result.ok) {
                        setTeammates((prev) => prev.filter((t) => t.id !== teammate.id));
                      }
                    }}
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
