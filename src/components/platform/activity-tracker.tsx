"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { logClick, logPageView } from "@/lib/bug-reports/activity-log";

function labelFor(el: Element): string | null {
  const target = el.closest("button, a, [role=button]");
  if (!target) return null;
  const aria = target.getAttribute("aria-label");
  if (aria) return aria.trim();
  const text = target.textContent?.trim();
  if (text) return text.slice(0, 60);
  return target.tagName.toLowerCase();
}

/**
 * Componente invisível (sem nada na tela) montado uma vez em cada
 * shell da plataforma (Admin/Employee e Área do cliente) que alimenta
 * o histórico de ações usado pelo "Report a bug" (ver
 * src/lib/bug-reports/activity-log.ts).
 */
export function ActivityTracker() {
  const pathname = usePathname();
  const lastLogged = useRef<string | null>(null);

  useEffect(() => {
    if (lastLogged.current === pathname) return;
    lastLogged.current = pathname;
    logPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const label = labelFor(event.target);
      if (label) logClick(label);
    }
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return null;
}
