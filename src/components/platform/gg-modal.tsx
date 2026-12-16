"use client";

import { useEffect } from "react";

/**
 * Modal centralizado — porte de `GGX.modal` do artefato (.ggmodal /
 * .ggmodal-box, ver admin-theme.css). Usado pelo link de Pix e pelo
 * motivo de recusa de tarefa.
 */
export function GgModal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="ggmodal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ggmodal-box" role="dialog">
        {children}
      </div>
    </div>
  );
}
