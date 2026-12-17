"use client";

import { Plus, UsersThree } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef, useState } from "react";
import { ListEmptyState } from "@/components/platform/list-empty-state";

type ClientOption = { id: string; name: string };

/**
 * Botão "New project" + painel de criação em nome de um cliente —
 * markup e classes literais do artefato (.card / .field / .input /
 * .textarea / .btn). Só simula: ainda não cria nada de verdade no
 * banco (mesma lógica de "tela só" das outras telas da plataforma).
 */
export function NewProjectPanel({ clients }: { clients: ClientOption[] }) {
  const [open, setOpen] = useState(false);
  const [createdFor, setCreatedFor] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clientId = new FormData(event.currentTarget).get("client");
    const client = clients.find((c) => c.id === clientId);
    setCreatedFor(client?.name ?? clients[0]?.name ?? "");
    timeoutRef.current = setTimeout(() => {
      setOpen(false);
      setCreatedFor(null);
    }, 1800);
  }

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div>
          <h1 className="page-title">Clients</h1>
          <p className="text-sm muted" style={{ marginTop: 4 }}>
            Everyone who has requested a budget or placed an order.
          </p>
        </div>
        <button type="button" className="btn btn-default" onClick={() => setOpen((v) => !v)}>
          <Plus className="icon" />
          New project
        </button>
      </div>

      {open ? (
        <div className="card">
          {clients.length === 0 ? (
            <>
              <div className="card-header">
                <p className="card-title">New project</p>
                <p className="card-description">Create a project on behalf of a client.</p>
              </div>
              <ListEmptyState icon={UsersThree} title="No clients yet." description="Add a client first." />
            </>
          ) : createdFor ? (
            <>
              <p style={{ fontWeight: 600 }}>Project created for {createdFor} ✓</p>
              <p className="text-sm muted">It now shows up on the production board as a new request.</p>
            </>
          ) : (
            <>
              <div className="card-header">
                <p className="card-title">New project</p>
                <p className="card-description">Create a project on behalf of a client.</p>
              </div>
              <form style={{ display: "flex", flexDirection: "column", gap: 16 }} onSubmit={handleSubmit}>
                <div className="field">
                  <label className="label" htmlFor="np-client">
                    Client
                  </label>
                  <select className="input" id="np-client" name="client" defaultValue={clients[0]?.id}>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="np-briefing">
                    Briefing
                  </label>
                  <textarea className="textarea" id="np-briefing" rows={4} placeholder="Describe the project…" />
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button type="submit" className="btn btn-default">
                    Create project
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      ) : null}
    </>
  );
}
