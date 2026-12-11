"use client";

import { SignOut } from "@phosphor-icons/react/dist/ssr";
import { useId, useState } from "react";
import { signOut } from "@/lib/auth/actions";

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Pílula de usuário da topbar (.userwrap / .userpill / .usermenu,
 * classes literais do artefato aprovado). O menu por enquanto só tem
 * "Log out" — o painel completo (troca de visão etc.) é uma tarefa
 * separada (ver task #30).
 */
export function UserPill({ name, subtitle }: { name: string; subtitle: string }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  return (
    <div className="userwrap">
      <button
        type="button"
        className="userpill"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
      >
        <span className="av">{initialsFromName(name)}</span>
        <div>
          <b>{name}</b>
          <small>{subtitle}</small>
        </div>
      </button>
      <div id={menuId} className="usermenu" role="menu" hidden={!open}>
        <button
          type="button"
          className="dropdown-item"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => signOut()}
        >
          <SignOut className="icon" />
          Log out
        </button>
      </div>
    </div>
  );
}
