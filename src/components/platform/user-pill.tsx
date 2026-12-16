"use client";

import { Gear, SignOut } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { signOut } from "@/lib/auth/actions";

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Pílula de usuário da topbar (.userwrap / .userpill / .usermenu /
 * .um-label, classes literais do artefato aprovado). O artefato
 * original também tem um seletor de "viewing as" pra testar os 3
 * perfis sem precisar logar de verdade — não existe aqui porque já
 * temos login real (mesma decisão do AdminShell).
 */
export function UserPill({
  name,
  subtitle,
  accountHref,
}: {
  name: string;
  subtitle: string;
  accountHref?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div className="userwrap" ref={wrapRef}>
      <button
        type="button"
        className="userpill"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="av">{initialsFromName(name)}</span>
        <div>
          <b>{name}</b>
          <small>{subtitle}</small>
        </div>
      </button>
      <div id={menuId} className="usermenu" role="menu" hidden={!open}>
        {accountHref && (
          <>
            <Link href={accountHref} className="dropdown-item" onClick={() => setOpen(false)}>
              <Gear className="icon" />
              Account settings
            </Link>
            <hr />
          </>
        )}
        <button type="button" className="dropdown-item" onClick={() => signOut()}>
          <SignOut className="icon" />
          Log out
        </button>
      </div>
    </div>
  );
}
