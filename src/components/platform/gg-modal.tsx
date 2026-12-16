"use client";

import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal centralizado — porte de `GGX.modal` do artefato (.ggmodal /
 * .ggmodal-box, ver admin-theme.css). Usado pelo link de Pix e pelo
 * motivo de recusa de tarefa.
 *
 * Move o foco pro primeiro elemento focável ao abrir, prende Tab/Shift+Tab
 * dentro do modal enquanto aberto, e devolve o foco pra quem abriu o
 * modal ao fechar (achado de QA A11y, ver skill qa-completo-plataforma).
 */
export function GgModal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<Element | null>(null);

  useEffect(() => {
    triggerRef.current = document.activeElement;
    const box = boxRef.current;
    const focusable = box?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
    focusable?.[0]?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !box) return;
      const items = Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (triggerRef.current instanceof HTMLElement) triggerRef.current.focus();
    };
  }, [onClose]);

  return (
    <div
      className="ggmodal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ggmodal-box" role="dialog" aria-modal="true" ref={boxRef}>
        {children}
      </div>
    </div>
  );
}
