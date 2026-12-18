"use client";

import { useEffect, useRef } from "react";

/**
 * Efeito de "lanterna" do protótipo (site/index.html, custom element
 * gg-ascii-light): o desenho em pontos (estilo ASCII/stipple) atrás do
 * grillz some aos poucos (opacity .55) e fica 100% visível só onde o
 * mouse passa por cima, via um mask radial que segue o cursor.
 *
 * Simplificação assumida: o protótipo usa uma grade 3D com perspectiva
 * que muda com o scroll da página inteira (GGHomeContinuumBackground);
 * aqui só replicamos a parte que pertence ao hero da Home (ascii +
 * reveal por cursor), sem a grade de fundo ligada ao scroll da página
 * toda — ver nota em site.css.
 */
export function HeroAsciiLight() {
  const revealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = revealRef.current;
    if (!el) return;
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const host = el.closest(".hero-grillz");
    if (!host) return;

    function onMove(event: PointerEvent) {
      const rect = host!.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      el!.style.setProperty("--light-x", `${x}%`);
      el!.style.setProperty("--light-y", `${y}%`);
      el!.classList.add("is-tracking");
    }
    function onLeave() {
      el!.classList.remove("is-tracking");
    }

    host.addEventListener("pointermove", onMove as EventListener);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove as EventListener);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      {/* Camada base: sempre visível a opacity .55 (ver .hero-grillz__ascii em site.css). */}
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG decorativo gigante (não passa pelo otimizador de imagem) */}
      <img className="hero-grillz__ascii" src="/brand/site/hero-ascii.svg" alt="" width={1178} height={390} decoding="async" />
      {/* Segunda cópia, só revelada (opacity 1) dentro do círculo que segue o cursor. */}
      <div className="hero-grillz__reveal" ref={revealRef} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG decorativo gigante (não passa pelo otimizador de imagem) */}
        <img className="hero-grillz__ascii" src="/brand/site/hero-ascii.svg" alt="" width={1178} height={390} decoding="async" />
      </div>
    </>
  );
}
