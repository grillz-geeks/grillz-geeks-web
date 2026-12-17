"use client";

import { useLayoutEffect, useRef } from "react";
import { useTranslations } from "next-intl";

/**
 * Transição curta ao abrir a Academy — porte simplificado do "Academy
 * loader" do protótipo (`gg-acad-loader`): lá é uma animação física de
 * stickers caindo e empilhando até preencher a tela (com física de
 * gravidade/quique); aqui mantemos o espírito — uma tela cheia navy com
 * "ACADEMY" e um contador de carregamento — sem a simulação de física
 * completa (exigiria sprites de sticker à parte). Roda toda vez que a
 * página é aberta (sem gate de sessão, igual ao protótipo).
 */
export function AcademyLoader() {
  const t = useTranslations("Common.academyLoader");
  const rootRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      el.remove();
      return;
    }

    const DURATION = 850;
    const start = performance.now();
    let raf = 0;

    function tick(now: number) {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / DURATION) * 100));
      if (percentRef.current) {
        percentRef.current.textContent = String(pct).padStart(2, "0");
      }
      if (elapsed < DURATION) {
        raf = requestAnimationFrame(tick);
      } else {
        finish();
      }
    }

    function finish() {
      if (!el) return;
      el.classList.add("opacity-0", "pointer-events-none");
      setTimeout(() => el.remove(), 450);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center gap-4 bg-(--site-navy) transition-opacity duration-450"
      role="status"
      aria-live="polite"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 42px), repeating-linear-gradient(90deg, #fff 0 1px, transparent 1px 42px)",
        }}
      />
      <p
        className="text-5xl font-black tracking-tight text-(--site-yellow) uppercase sm:text-7xl"
        style={{ fontFamily: "var(--font-site-display)" }}
      >
        {t("word")}
      </p>
      <p className="font-mono text-xs tracking-[0.2em] text-(--site-slate) uppercase">
        [ {t("loading")} — <span ref={percentRef}>00</span>% ]
      </p>
    </div>
  );
}
