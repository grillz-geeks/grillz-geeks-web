"use client";

import { useEffect, useRef } from "react";

/**
 * Efeito "decode" do rótulo dos botões (gg-cad-label do protótipo
 * site/index.html, função wireBtn/measureBtn por volta da linha 12674).
 * Porte literal, não aproximado:
 *
 * - Dois spans sobrepostos: __real (sempre visível em repouso) e
 *   __visual (fonte pixelada "Doto" 800, some em repouso, cobre o real
 *   no hover/foco — ver CSS .gg-has-doto .gg-button:hover .gg-cad-label__real
 *   /__visual em site.css).
 * - Só reage ao mouse/ponteiro (pointerenter), igual ao protótipo — o
 *   foco por teclado já mostra o rótulo em Doto estático via CSS
 *   (:focus-visible em site.css), sem embaralhar.
 * - Ao passar o mouse: 420ms (--gg-motion-cad-decode-duration), cada
 *   frame troca os caracteres ainda não "resolvidos" por um caractere
 *   aleatório do POOL; o número de caracteres já resolvidos cresce como
 *   floor(progresso * tamanho do texto * 1.15) — por isso o texto termina
 *   de se resolver um pouco antes dos 420ms completos.
 * - Enquanto embaralha, a variável --gg-cad-rx (usada no text-shadow
 *   vermelho/ciano em site.css) oscila aleatoriamente entre 0.06em e
 *   0.2em, criando o efeito de "aberração cromática"; ao terminar volta
 *   para 0.06em.
 * - Ao tirar o mouse: cancela a animação e volta o texto real
 *   imediatamente (sem "re-embaralhar" ao sair — igual ao protótipo).
 * - prefers-reduced-motion: não anima nada, só fixa --gg-cad-rx em
 *   0.06em (texto sempre legível, sem o split cromático piscando).
 */
const POOL = "#%&*+=<>/\\01ABCDEFGHJKMNPQRSTUVWXYZ";
const DECODE_DURATION_MS = 420;
const SETTLE_RATE = 1.15;

export function ScrambleText({ text }: { text: string }) {
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const real = root.querySelector<HTMLSpanElement>(".gg-cad-label__real");
    const vis = root.querySelector<HTMLSpanElement>(".gg-cad-label__visual");
    const btn = root.closest<HTMLElement>(".site-gg-button, .site-cta");
    if (!real || !vis || !btn) return;

    // measureBtn do protótipo: a fonte Doto tem largura de caractere
    // diferente da fonte normal, então ajustamos o letter-spacing do
    // rótulo visual pra ele ocupar exatamente a mesma largura do rótulo
    // real, e travamos essa largura no span — assim o botão não "pula"
    // de tamanho ao trocar de um rótulo pro outro no hover.
    const measure = () => {
      root.style.width = "";
      vis.style.letterSpacing = "0px";
      const rw = real.getBoundingClientRect().width;
      if (text.length > 1) {
        const visWidth = vis.getBoundingClientRect().width;
        const k = (rw - visWidth) / (text.length - 1);
        vis.style.letterSpacing = Number.isFinite(k) ? `${k.toFixed(3)}px` : "0px";
      }
      if (rw) root.style.width = `${Math.ceil(rw)}px`;
    };
    measure();
    if (document.fonts) document.fonts.ready.then(measure);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const onEnter = () => {
      cancelAnimationFrame(raf);
      vis.textContent = text;
      if (reduce.matches) {
        btn.style.setProperty("--gg-cad-rx", ".06em");
        return;
      }
      const start = performance.now();
      const n = text.length;
      const frame = (now: number) => {
        const p = Math.min(1, (now - start) / DECODE_DURATION_MS);
        const settled = Math.floor(p * n * SETTLE_RATE);
        let out = "";
        for (let i = 0; i < n; i++) {
          const c = text[i];
          out += c === " " || i < settled ? c : POOL[(Math.random() * POOL.length) | 0];
        }
        vis.textContent = out;
        if (p < 1) {
          btn.style.setProperty("--gg-cad-rx", `${(0.06 + Math.random() * 0.14).toFixed(3)}em`);
          raf = requestAnimationFrame(frame);
        } else {
          vis.textContent = text;
          btn.style.setProperty("--gg-cad-rx", ".06em");
        }
      };
      raf = requestAnimationFrame(frame);
    };

    const onLeave = () => {
      cancelAnimationFrame(raf);
      vis.textContent = text;
      btn.classList.remove("is-cad-pointerpress");
    };

    // "is-cad-pointerpress"/"is-cad-keypress": o protótipo garante pelo
    // menos 90ms de feedback de "pressionado" (corners somem — ver
    // :active em site.css) mesmo num clique muito rápido, e 120ms fixos
    // no Enter/Espaço pelo teclado.
    let pressedAt = 0;
    const onPointerDown = () => {
      pressedAt = performance.now();
      btn.classList.add("is-cad-pointerpress");
    };
    const releasePress = () => {
      const elapsed = performance.now() - pressedAt;
      setTimeout(() => btn.classList.remove("is-cad-pointerpress"), Math.max(0, 90 - elapsed));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!["Enter", " "].includes(e.key) || e.repeat) return;
      btn.classList.add("is-cad-keypress");
      setTimeout(() => btn.classList.remove("is-cad-keypress"), 120);
    };

    btn.addEventListener("pointerenter", onEnter);
    btn.addEventListener("pointerleave", onLeave);
    btn.addEventListener("pointerdown", onPointerDown);
    btn.addEventListener("pointerup", releasePress);
    btn.addEventListener("pointercancel", releasePress);
    btn.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      btn.removeEventListener("pointerenter", onEnter);
      btn.removeEventListener("pointerleave", onLeave);
      btn.removeEventListener("pointerdown", onPointerDown);
      btn.removeEventListener("pointerup", releasePress);
      btn.removeEventListener("pointercancel", releasePress);
      btn.removeEventListener("keydown", onKeyDown);
    };
  }, [text]);

  return (
    <span ref={rootRef} className="gg-cad-label">
      <span className="gg-cad-label__real">{text}</span>
      <span className="gg-cad-label__visual" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
