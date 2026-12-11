/**
 * Renderizador da arcada dentária (SVG) — porte literal de `mouthSvg`/`MET`
 * do artefato Admin aprovado. Os dados dos dentes (contorno + caminho interno)
 * são estáticos (ver arch-data.ts) — não há geometria calculada em runtime.
 *
 * Usado pela ficha do pedido e pela revisão de design (com pins).
 */
import { useId } from "react";
import { ARCH_BOTTOM, ARCH_TOP, ARCH_VIEWBOX } from "./arch-data";

export type ArchMetal = "gold" | "silver" | "rose" | "tooth" | "gum";

export const METAL_PALETTE: Record<ArchMetal, [string, string, string]> = {
  gold: ["#7a5a14", "#e4b85c", "#f7e6a8"],
  silver: ["#5e677a", "#b3bccb", "#f6f8fc"],
  rose: ["#8f524b", "#da9b90", "#ffe0d6"],
  tooth: ["#aaa18c", "#e6dfcd", "#fffdf6"],
  gum: ["#a94560", "#e68a98", "#f6b3bd"],
};

export type ArchSide = { n: number; m: ArchMetal; s?: boolean | number; idx?: number[] };

export type ArchArt = {
  strokes?: { c: string; w: number; d: string }[];
  imgs?: { src: string; x: number; y: number; w: number; h: number }[];
  texts?: { t: string; font: string; size: number; b?: boolean; i?: boolean; u?: boolean; c: string; x: number; y: number }[];
};

export type MouthConfig = {
  top?: ArchSide;
  bottom?: ArchSide;
  /** Traço/PNG/texto do cliente sobre a arcada — porte de `artLayer`. */
  art?: ArchArt | null;
};

/** Camada de arte opcional sobre a arcada (traço à mão, PNG enviado, texto) — porte literal de `artLayer`. */
function ArtLayer({ art }: { art?: ArchArt | null }) {
  if (!art) return null;
  return (
    <>
      {(art.strokes ?? []).map((s, i) => (
        <path key={`s${i}`} d={s.d} fill="none" stroke={s.c} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {(art.imgs ?? []).map((m, i) => (
        <image key={`i${i}`} href={m.src} x={m.x - m.w / 2} y={m.y - m.h / 2} width={m.w} height={m.h} preserveAspectRatio="xMidYMid meet" />
      ))}
      {(art.texts ?? []).map((t, i) => (
        <text
          key={`t${i}`}
          x={t.x}
          y={t.y}
          textAnchor="middle"
          dominantBaseline="central"
          style={{
            fontFamily: `'${String(t.font).replace(/['"<>]/g, "")}', sans-serif`,
            fontSize: t.size,
            fontWeight: t.b ? 700 : 400,
            fontStyle: t.i ? "italic" : "normal",
            textDecoration: t.u ? "underline" : "none",
          }}
          fill={t.c}
        >
          {t.t}
        </text>
      ))}
    </>
  );
}

/**
 * `zoom`: quando > 0, recorta só os dentes do meio (como nas miniaturas
 * da ficha/kanban) — mesmo comportamento do artefato.
 */
export function MouthSvg({ config, zoom = 0, className }: { config: MouthConfig; zoom?: number; className?: string }) {
  const id = useId().replace(/[:]/g, "");
  let vb = ARCH_VIEWBOX;

  if (zoom) {
    const kz = Math.max(2, Math.min(14, zoom));
    let zx0 = Infinity;
    let zx1 = -Infinity;
    for (const row of [ARCH_TOP, ARCH_BOTTOM]) {
      const l = Math.floor((row.length - kz) / 2);
      const h = l + kz - 1;
      zx0 = Math.min(zx0, row[l].x + row[l].dx - row[l].w / 2);
      zx1 = Math.max(zx1, row[h].x + row[h].dx + row[h].w / 2);
    }
    vb = [Math.round(zx0 - 14), ARCH_VIEWBOX[1], Math.round(zx1 - zx0 + 28), ARCH_VIEWBOX[3]];
  }

  const arches: { side: "top" | "bottom"; row: typeof ARCH_TOP }[] = [
    { side: "top", row: ARCH_TOP },
    { side: "bottom", row: ARCH_BOTTOM },
  ];

  return (
    <svg
      className={["mouth", className].filter(Boolean).join(" ")}
      viewBox={vb.join(" ")}
      preserveAspectRatio={zoom ? "xMidYMid slice" : undefined}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Dental arches preview"
    >
      <defs>
        {arches.map(({ side }) => {
          const p = config[side];
          if (!p) return null;
          const pal = METAL_PALETTE[p.m] || METAL_PALETTE.gold;
          return (
            <linearGradient key={side} id={id + side} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={pal[2]} />
              <stop offset=".55" stopColor={pal[1]} />
              <stop offset="1" stopColor={pal[0]} />
            </linearGradient>
          );
        })}
        <radialGradient id={id + "st"} cx=".35" cy=".35" r=".7">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#8fd3e8" />
        </radialGradient>
      </defs>
      <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} rx={44} fill="#d3d6dc" />
      {arches.map(({ side, row }) => {
        const p = config[side];
        const n = row.length;
        const c = p ? Math.min(p.n, n) : 0;
        const lo = Math.floor((n - c) / 2);
        const hi = lo + c - 1;
        return row.map((t, i) => {
          const on = !!p && (p.idx ? p.idx.indexOf(i) > -1 : i >= lo && i <= hi);
          return (
            <g key={side + i} transform={`translate(${t.dx || 0} 0)`}>
              <path d={t.o} fill="#0c2266" />
              <path
                d={t.i}
                fill={on ? `url(#${id + side})` : "#fff"}
                stroke={on ? "#0c2266" : undefined}
                strokeWidth={on ? 10 : undefined}
                strokeLinejoin={on ? "round" : undefined}
              />
              {on ? (
                <>
                  <rect
                    x={(t.x - t.w * 0.24).toFixed(1)}
                    y={(t.y - t.h * 0.3).toFixed(1)}
                    width={(t.w * 0.1).toFixed(1)}
                    height={(t.h * 0.42).toFixed(1)}
                    rx={(t.w * 0.05).toFixed(1)}
                    fill="#fff"
                    opacity={0.5}
                  />
                  {p?.s ? (
                    <circle cx={t.x} cy={t.y} r={(t.w * 0.13).toFixed(1)} fill={`url(#${id}st)`} stroke="#fff" strokeWidth={3} />
                  ) : null}
                </>
              ) : null}
            </g>
          );
        });
      })}
      <ArtLayer art={config.art} />
    </svg>
  );
}
