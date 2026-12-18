"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

/**
 * Animação de abertura da Academy — porte fiel do "Academy loader" do
 * protótipo (`gg-acad-loader`): vários stickers (cara, sorriso, diamante,
 * moeda de ouro, logo azul, logo branco) caem com física simples
 * (gravidade + um pequeno quique ao assentar) e vão empilhando até
 * preencher a tela — o contador "[ Loading — NN% ]" segue a % da tela já
 * coberta pelos stickers, não um tempo fixo. Ao terminar, o loader desliza
 * pra fora pelo topo. Respeita prefers-reduced-motion (pula direto pro
 * final). Roda toda vez que a página é aberta (sem gate de sessão, igual
 * ao protótipo).
 */

const STICKERS = {
  face: "/brand/site/academy-stickers/face.svg",
  smile: "/brand/site/academy-stickers/smile.svg",
  diamond: "/brand/site/academy-stickers/diamond.svg",
  gold: "/brand/site/academy-stickers/gold.svg",
  logoBlue: "/brand/site/academy-stickers/logoBlue.svg",
  logoWhite: "/brand/site/academy-stickers/logoWhite.svg",
} as const;

type StickerKind = keyof typeof STICKERS;

const KINDS = Object.keys(STICKERS) as StickerKind[];

// altura/largura de cada SVG original, pra manter a proporção certa.
const RATIO: Record<StickerKind, number> = {
  face: 921.6 / 867.39,
  smile: 604.23 / 760.09,
  diamond: 0.8857142857142857,
  gold: 0.8857142857142857,
  logoBlue: 0.6882067851373183,
  logoWhite: 0.6882067851373183,
};

const CELL = 22;
const MAX_STICKERS = 620;

type LiveSticker = {
  img: HTMLImageElement;
  x: number;
  fromY: number;
  restY: number;
  rot: number;
  flip: number;
  start: number;
  dur: number;
  r0: number;
  settled?: boolean;
};

export function AcademyLoader() {
  const t = useTranslations("Common.academyLoader");
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    const fieldEl = fieldRef.current;
    if (!el || !fieldEl) return;
    const field = fieldEl;

    const pctEl = percentRef.current;
    let raf = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const setTimer = (fn: () => void, ms: number) => {
      const id = setTimeout(fn, ms);
      timers.push(id);
      return id;
    };

    function finish() {
      el!.classList.add("gg-acad-loader--out");
      setTimer(() => el!.remove(), 900);
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (pctEl) pctEl.textContent = "100";
      setTimer(() => {
        el.style.transition = "opacity .4s";
        el.style.opacity = "0";
        setTimer(() => el.remove(), 450);
      }, 500);
      return () => timers.forEach(clearTimeout);
    }

    let seed = (Date.now() % 100000) + 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const W = () => field.clientWidth;
    const H = () => field.clientHeight;
    const gc = Math.max(1, Math.ceil(W() / CELL));
    const gr = Math.max(1, Math.ceil(H() / CELL));
    const occ = new Uint8Array(gc * gr);

    function mark(cx: number, cy: number, rx: number, ry: number) {
      const x0 = Math.max(0, Math.floor((cx - rx) / CELL));
      const x1 = Math.min(gc - 1, Math.floor((cx + rx) / CELL));
      const y0 = Math.max(0, Math.floor((cy - ry) / CELL));
      const y1 = Math.min(gr - 1, Math.floor((cy + ry) / CELL));
      for (let j = y0; j <= y1; j++) {
        for (let i = x0; i <= x1; i++) {
          const dx = ((i + 0.5) * CELL - cx) / rx;
          const dy = ((j + 0.5) * CELL - cy) / ry;
          if (dx * dx + dy * dy <= 1) occ[j * gc + i] = 1;
        }
      }
    }

    function holes() {
      const out: number[] = [];
      for (let k = 0; k < occ.length; k++) if (!occ[k]) out.push(k);
      return out;
    }

    const live: LiveSticker[] = [];
    let spawned = 0;
    const t0 = performance.now();
    let done = false;
    let nextAt = 0;

    function spawn(now: number, target: [number, number]) {
      const w = W();
      const h = H();
      const k: StickerKind = spawned === 0 ? "face" : KINDS[(rnd() * KINDS.length) | 0];
      const base = Math.min(w, h);
      const sw = base * (0.2 + rnd() * 0.16);
      const sh = sw * RATIO[k];
      const x = target[0] - sw / 2;
      const restY = target[1] - sh / 2;
      mark(x + sw / 2, restY + sh / 2, sw * 0.42, sh * 0.42);
      const rot = (rnd() * 2 - 1) * 28;
      const flip = k.startsWith("logo") ? 1 : rnd() < 0.5 ? -1 : 1;
      const img = document.createElement("img");
      img.className = "gg-acad-loader__stk";
      img.alt = "";
      img.src = STICKERS[k];
      img.style.width = `${sw}px`;
      field.append(img);
      const fromY = -sh - 40 - rnd() * 120;
      const dur = Math.max(260, Math.sqrt(Math.max(1, restY - fromY)) * 15);
      live.push({ img, x, fromY, restY, rot, flip, start: now, dur, r0: rot + (rnd() * 2 - 1) * 50 });
      spawned++;
    }

    function frame(now: number) {
      const elapsed = now - t0;
      if (!done) {
        const interval = Math.max(7, 110 - elapsed * 0.075);
        while (now >= nextAt && !done) {
          const hs = holes();
          if (!hs.length || spawned > MAX_STICKERS) {
            done = true;
            break;
          }
          let maxR = 0;
          for (const c of hs) {
            const r = (c / gc) | 0;
            if (r > maxR) maxR = r;
          }
          const band = rnd() < 0.22 ? hs : hs.filter((c) => ((c / gc) | 0) >= maxR - 10 - ((rnd() * 8) | 0));
          const c = band[(rnd() * band.length) | 0];
          spawn(now, [
            ((c % gc) + 0.5) * CELL + (rnd() * 2 - 1) * CELL,
            (Math.floor(c / gc) + 0.5) * CELL + rnd() * CELL * 1.5,
          ]);
          nextAt = (nextAt || now) + interval;
        }
        let cov = 0;
        for (let q = 0; q < occ.length; q++) cov += occ[q];
        const p = Math.min(99, Math.round((cov / occ.length) * 100));
        if (pctEl) pctEl.textContent = String(p).padStart(2, "0");
      }
      let moving = false;
      for (const s of live) {
        if (s.settled) continue;
        const tt = Math.min(1, (now - s.start) / s.dur);
        let y: number;
        if (tt < 0.82) {
          const u = tt / 0.82;
          y = s.fromY + (s.restY - s.fromY) * u * u;
        } else {
          const u = (tt - 0.82) / 0.18;
          y = s.restY - Math.sin(u * Math.PI) * Math.min(26, (s.restY - s.fromY) * 0.03);
        }
        const r = s.r0 + (s.rot - s.r0) * Math.min(1, tt * 1.15);
        s.img.style.transform = `translate(${s.x}px, ${y}px) rotate(${r}deg) scaleX(${s.flip})`;
        if (tt >= 1) s.settled = true;
        else moving = true;
      }
      if (done && !moving) {
        if (pctEl) pctEl.textContent = "100";
        setTimer(finish, 420);
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div ref={rootRef} className="gg-acad-loader" role="status" aria-live="polite">
      <div className="gg-acad-loader__grain" aria-hidden="true" />
      <div ref={fieldRef} className="gg-acad-loader__field" aria-hidden="true" />
      <p className="gg-acad-loader__word">{t("word")}</p>
      <span className="gg-acad-loader__meta">
        [ {t("loading")} — <b ref={percentRef}>00</b>% ]
      </span>
    </div>
  );
}
