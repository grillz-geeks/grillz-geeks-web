"use client";

/**
 * Seletor "Design it" — porte literal de `design-it-wizard.js` (passo
 * "Teeth & finish") do handoff `handoff/arcada/`. Usado tanto pela aba
 * "Selector" de Novo projeto (`/app/projects/new`) quanto pela página
 * pública `/design-your-grillz` — mesma tela, como a Thais confirmou
 * ("a tela 'design your grillz' é igual a 'new order' da plataforma").
 *
 * Fidelidade: estrutura/estados/regras batem com o handoff (famílias,
 * gaps, esmalte, metais, estojos). Simplificações conscientes vs. o
 * artefato original: sem arrasto multi-dente (clique dente a dente), sem
 * handles de redimensionar PNG por canto (usa o slider), e o color-picker
 * usa <input type="color"> nativo em vez do painel HSV customizado do
 * artefato — a ferramenta "Point" foi deixada de fora, como pedido.
 */
import { useEffect, useRef, useState } from "react";
import { ARCH_BOTTOM, ARCH_TOP, ARCH_VIEWBOX, type ArchTooth } from "@/lib/ggx/arch-data";
import {
  FAMILIES,
  GAPS,
  METALS,
  SPR,
  SPR2,
  STONES,
  atlasStride,
  familyOf,
  metKey,
  spritePath,
  stoneSuffix,
  type Finish,
} from "@/lib/ggx/sprites-data";
import {
  parseToothKey,
  toothKey,
  type SelectorAction,
  type ToothSelectorState,
} from "@/lib/ggx/tooth-selector-state";

const ENAMEL_COLORS = ["#0b0b0f", "#f4f1ea", "#d62839", "#f08a24", "#f5c518", "#1e9e57", "#1f5fd1", "#7b3fbf", "#f06ba8"];
const INK_SWATCHES = ["#0c2266", "#e4b85c", "#d94a4a", "#2f9e6b", "#ffffff", "#111111"];
const GOOGLE_FONTS = ["Roboto", "Open Sans", "Montserrat", "Lato", "Poppins", "Inter", "Oswald", "Raleway", "Playfair Display", "Merriweather", "Pacifico", "Dancing Script", "Permanent Marker", "Caveat", "Bebas Neue", "Anton", "Archivo Black", "Righteous", "Bangers"];

function loadGoogleFont(name: string) {
  if (!name || typeof document === "undefined") return;
  const id = "gf-" + name.replace(/\W+/g, "_");
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, "+")}:ital,wght@0,400;0,700;1,400;1,700&display=swap`;
  document.head.appendChild(link);
}

function pathD(pts: [number, number][]): string {
  const f = (n: number) => Math.round(n * 10) / 10;
  if (pts.length < 2) return `M ${f(pts[0][0])} ${f(pts[0][1])} l 0.1 0.1`;
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += ` Q ${f(pts[i][0])} ${f(pts[i][1])} ${f((pts[i][0] + pts[i + 1][0]) / 2)} ${f((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L ${f(last[0])} ${f(last[1])}`;
}

/** índice do dente dentro do atlas de sprites (14/18 posições), com clamp — ver nota de fidelidade no topo do arquivo. */
function atlasTeethIndex(row: "top" | "bot", i: number, n: number, entries: number): number {
  const k = row === "top" ? i - Math.round((n - 8) / 2) : 8 + i - Math.round((n - 10) / 2);
  return Math.max(0, Math.min(entries - 1, k));
}

export function ToothSelector({ state, dispatch }: { state: ToothSelectorState; dispatch: React.Dispatch<SelectorAction> }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [live, setLive] = useState<{ pts: [number, number][] } | null>(null);
  const [drag, setDrag] = useState<{ kind: "img" | "text"; index: number; startX: number; startY: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    loadGoogleFont(state.ts.font);
  }, [state.ts.font]);

  const fam = familyOf(state.fam);
  const hasSel = state.sel.length > 0;
  const openFaceSelected = state.sel.some((k) => /^openface_/.test(state.sty[k] || ""));
  const noneStyled = state.top.length === 0 && state.bot.length === 0;

  function svgPoint(e: React.PointerEvent): { x: number; y: number } {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    return { x: m.x, y: m.y };
  }

  function onStagePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    const q = svgPoint(e);
    if (state.tool === "brush") {
      setLive({ pts: [[q.x, q.y]] });
      return;
    }
    if (state.tool === "text") {
      dispatch({
        type: "add-text",
        text: { ...state.ts, t: state.ts.t || "Text", x: Math.round(q.x), y: Math.round(q.y) },
      });
      return;
    }
  }

  function onStagePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (live) {
      const q = svgPoint(e);
      const lastPt = live.pts[live.pts.length - 1];
      if (Math.hypot(q.x - lastPt[0], q.y - lastPt[1]) > 5) setLive({ pts: [...live.pts, [q.x, q.y]] });
      return;
    }
    if (drag) {
      const q = svgPoint(e);
      const nx = Math.round(drag.ox + (q.x - drag.startX));
      const ny = Math.round(drag.oy + (q.y - drag.startY));
      if (drag.kind === "img") dispatch({ type: "move-image", index: drag.index, x: nx, y: ny });
      else dispatch({ type: "move-text", index: drag.index, x: nx, y: ny });
    }
  }

  function onStagePointerUp() {
    if (live) {
      if (live.pts.length > 1) dispatch({ type: "add-stroke", stroke: { c: state.ink, w: state.sz, d: pathD(live.pts) } });
      setLive(null);
    }
    setDrag(null);
  }

  function onStageClick(e: React.MouseEvent<SVGSVGElement>) {
    const target = e.target as Element;
    if (target.closest("[data-tooth]") || target.closest("[data-gap]") || target.closest("[data-im]") || target.closest("[data-tx]")) return;
    if (state.tool === "teeth" && (hasSel || state.gapMode)) dispatch({ type: "deselect-all" });
    if (state.tool !== "teeth") {
      if (state.isel !== null) dispatch({ type: "select-image", index: null });
      if (state.tsel !== null) dispatch({ type: "select-text", index: null });
    }
  }

  function onPngUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const w = 260;
        const h = w * ((img.naturalHeight || 1) / (img.naturalWidth || 1));
        dispatch({ type: "add-image", img: { src, x: 1000, y: 447, w, h } });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <div className="selmap di-split">
      <div className="di-fields">
      <div className="fld">
        <label>Quick select</label>
        <div className="chipsel">
          {(
            [
              ["Top", "top"],
              ["Bottom", "bot"],
              ["Select all", "both"],
              ["Deselect all", "none"],
            ] as const
          ).map(([label, which]) => {
            const on =
              which === "none"
                ? false
                : which === "both"
                  ? state.top.length === ARCH_TOP.length && state.bot.length === ARCH_BOTTOM.length
                  : (which === "top" ? state.top : state.bot).length === (which === "top" ? ARCH_TOP : ARCH_BOTTOM).length;
            return (
              <button key={which} type="button" className={on ? "on" : ""} onClick={() => dispatch({ type: "quick-select", which })}>
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="fld">
        {["Full caps", "Open face"].map((grp) => (
          <div key={grp} style={{ marginTop: 8 }}>
            <label className="grp">{grp}</label>
            <div className="chipsel">
              {FAMILIES.filter((f) => f.grp === grp).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  disabled={!hasSel}
                  title={hasSel ? undefined : "Select teeth first"}
                  className={state.fam === f.id ? "on" : ""}
                  onClick={() => dispatch({ type: "apply-family", familyId: f.id })}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        ))}
        {hasSel && (
          <p className="text-xs muted" style={{ margin: "8px 0 0" }}>
            <button type="button" className="np-link" onClick={() => dispatch({ type: "clear-selection" })}>
              Clear selection
            </button>{" "}
            · <button type="button" className="np-link" onClick={() => dispatch({ type: "remove-style" })}>
              Remove style
            </button>
          </p>
        )}
      </div>

      <div className="fld">
        <label>Gaps</label>
        <div className="chipsel">
          <button type="button" className={state.gapMode ? "on" : ""} onClick={() => dispatch({ type: "toggle-gap-mode" })}>
            {state.gapMode ? "Done adding" : "Add gaps"}
          </button>
          {Object.keys(state.gaps).length > 0 && (
            <button type="button" onClick={() => dispatch({ type: "remove-all-gaps" })}>
              Remove all gaps
            </button>
          )}
        </div>
        {(state.gapMode || Object.keys(state.gaps).length > 0) && (
          <>
            {state.gapMode && <p className="text-xs muted" style={{ margin: "8px 0 0" }}>Click between the teeth to add or remove gaps. Click outside the teeth when you are done.</p>}
            <label className="grp">Gap type</label>
            <div className="chipsel">
              {(["lisa", "iced"] as const).map((v) => (
                <button key={v} type="button" className={state.gtype === v ? "on" : ""} onClick={() => dispatch({ type: "set-gap-type", gtype: v })}>
                  {v === "lisa" ? "Smooth" : "Iced"}
                </button>
              ))}
            </div>
            <label className="grp">Gap finish</label>
            <div className="chipsel">
              {(["polished", "matte"] as Finish[]).map((v) => (
                <button key={v} type="button" className={state.gfin === v ? "on" : ""} onClick={() => dispatch({ type: "set-gap-finish", gfin: v })}>
                  {v === "polished" ? "Polished" : "Matte"}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {openFaceSelected && (
        <div className="fld">
          <label>Enamel</label>
          <div className="chipsel">
            <button type="button" className="on" onClick={() => dispatch({ type: "set-enamel", color: null })}>
              None
            </button>
            {ENAMEL_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Enamel ${c}`}
                style={{ padding: 0, width: 32, height: 32, justifyContent: "center", background: c }}
                onClick={() => dispatch({ type: "set-enamel", color: c })}
              />
            ))}
            <label className="ena-pick" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "var(--navy)" }}>
              Custom{" "}
              <input
                type="color"
                defaultValue="#d62839"
                style={{ width: 36, height: 32, padding: 0, border: 0, background: "none", cursor: "pointer" }}
                onChange={(e) => dispatch({ type: "set-enamel", color: e.target.value })}
              />
            </label>
          </div>
          <p className="text-xs muted" style={{ margin: "6px 0 0" }}>Fills the open-face cutout on the selected teeth.</p>
        </div>
      )}

      <div className="fld">
        <label>Metal</label>
        <div className="chipsel">
          {METALS.map((m) => (
            <button key={m.key} type="button" className={state.metal === m.label ? "on" : ""} onClick={() => dispatch({ type: "set-metal", metal: m.label })}>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="fld">
        <label>Finish type</label>
        <div className="chipsel">
          {(["polished", "matte"] as Finish[]).map((v) => {
            const disabled = !!fam && !fam.fin.includes(v);
            return (
              <button key={v} type="button" disabled={disabled} className={state.finish.toLowerCase() === v && !disabled ? "on" : ""} onClick={() => dispatch({ type: "set-finish", finish: v === "matte" ? "Matte" : "Polished" })}>
                {v === "polished" ? "Polished" : "Matte"}
              </button>
            );
          })}
        </div>
        {fam && (
          <p className="text-xs muted" style={{ margin: "6px 0 0" }}>
            {fam.label}: {fam.fin.map((x) => (x === "matte" ? "Matte" : "Polished")).join(" and ")}
            {fam.fin.length > 1 ? "" : " only"}.
          </p>
        )}
      </div>

      {(state.fam === "pave" || state.fam === "icedtips") && (
      <div className="fld">
        <label>Stones</label>
        <div className="chipsel">
          {STONES.map((s) => (
            <button key={s} type="button" className={state.stones === s ? "on" : ""} onClick={() => dispatch({ type: "set-stones", stones: s })}>
              {s}
            </button>
          ))}
        </div>
      </div>
      )}
      </div>

      <div className="sm-stage">
      <div className="sm-canvas">
        <span className="cnt sm-badge">
          {state.top.length + state.bot.length} teeth
          {state.strokes.length ? ` · ${state.strokes.length} drawing${state.strokes.length === 1 ? "" : "s"}` : ""}
          {state.imgs.length ? ` · ${state.imgs.length} PNG` : ""}
          {state.texts.length ? ` · ${state.texts.length} text${state.texts.length === 1 ? "" : "s"}` : ""}
        </span>
        <svg
          ref={svgRef}
          id="sm-svg"
          viewBox={`${ARCH_VIEWBOX[0]} ${ARCH_VIEWBOX[1]} ${ARCH_VIEWBOX[2]} ${ARCH_VIEWBOX[3]}`}
          role="img"
          aria-label="Tooth selector"
          className={[state.gapMode ? "gapmode" : "", hasSel ? "has-sel" : "", state.tool === "brush" ? "painting" : "", state.tool !== "teeth" ? "notool" : ""].filter(Boolean).join(" ")}
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerLeave={onStagePointerUp}
          onClick={onStageClick}
        >
          <defs>
            <filter id="ggGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>
          <g id="sm-glow">
            {(["top", "bot"] as const).map((row) =>
              state.sel
                .filter((k) => parseToothKey(k).row === row)
                .map((k) => {
                  const { i } = parseToothKey(k);
                  const t = (row === "top" ? ARCH_TOP : ARCH_BOTTOM)[i];
                  if (!t) return null;
                  return (
                    <g key={k} transform={`translate(${t.dx || 0} 0)`}>
                      <path d={t.i} fill="#4d7cff" stroke="#4d7cff" strokeWidth={16} strokeLinejoin="round" filter="url(#ggGlow)" opacity={0.85} />
                    </g>
                  );
                }),
            )}
          </g>
          {(["top", "bot"] as const).map((row) => {
            const arch = row === "top" ? ARCH_TOP : ARCH_BOTTOM;
            return arch.map((t, i) => <ToothG key={row + i} row={row} i={i} t={t} n={arch.length} state={state} dispatch={dispatch} />);
          })}
          <GapsLayer state={state} dispatch={dispatch} />
          {state.strokes.map((s, idx) => (
            <path key={`s${idx}`} d={s.d} fill="none" stroke={s.c} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {live && <path d={pathD(live.pts)} fill="none" stroke={state.ink} strokeWidth={state.sz} strokeLinecap="round" strokeLinejoin="round" />}
          {state.imgs.map((m, idx) => (
            <g
              key={`im${idx}`}
              data-im={idx}
              style={{ cursor: "move" }}
              onPointerDown={(e) => {
                e.stopPropagation();
                dispatch({ type: "select-image", index: idx });
                const q = svgPoint(e);
                setDrag({ kind: "img", index: idx, startX: q.x, startY: q.y, ox: m.x, oy: m.y });
              }}
            >
              <image href={m.src} x={m.x - m.w / 2} y={m.y - m.h / 2} width={m.w} height={m.h} preserveAspectRatio="xMidYMid meet" />
              {state.isel === idx && (
                <rect x={m.x - m.w / 2} y={m.y - m.h / 2} width={m.w} height={m.h} fill="none" stroke="#0c2266" strokeWidth={3} strokeDasharray="10 8" />
              )}
            </g>
          ))}
          {state.texts.map((t, idx) => (
            <g
              key={`tx${idx}`}
              data-tx={idx}
              style={{ cursor: "move" }}
              onPointerDown={(e) => {
                e.stopPropagation();
                dispatch({ type: "select-text", index: idx });
                const q = svgPoint(e);
                setDrag({ kind: "text", index: idx, startX: q.x, startY: q.y, ox: t.x, oy: t.y });
              }}
            >
              {state.tsel === idx && (
                <rect
                  x={t.x - Math.max(40, t.t.length * t.size * 0.56) / 2 - 10}
                  y={t.y - t.size * 0.62}
                  width={Math.max(40, t.t.length * t.size * 0.56) + 20}
                  height={t.size * 1.24}
                  fill="rgba(255,255,255,.01)"
                  stroke="#0c2266"
                  strokeWidth={3}
                  strokeDasharray="10 8"
                />
              )}
              <text
                x={t.x}
                y={t.y}
                textAnchor="middle"
                dominantBaseline="central"
                style={{
                  fontFamily: `'${t.font.replace(/['"<>]/g, "")}', sans-serif`,
                  fontSize: t.size,
                  fontWeight: t.b ? 700 : 400,
                  fontStyle: t.i ? "italic" : "normal",
                  textDecoration: t.u ? "underline" : "none",
                }}
                fill={t.c}
              >
                {t.t}
              </text>
            </g>
          ))}
        </svg>
      </div>
        <ToolDock state={state} dispatch={dispatch} onPngUpload={onPngUpload} />
      </div>
      <p className="hint">
        {hasSel
          ? `${state.sel.length} teeth selected. Pick a style to apply it, or click outside the teeth to cancel the selection.`
          : "Select teeth on the arch (click), then pick a style. Select other teeth to apply a different style."}
      </p>
      {noneStyled ? null : null}
    </div>
  );
}

function ToothG({ row, i, t, n, state, dispatch }: { row: "top" | "bot"; i: number; t: ArchTooth; n: number; state: ToothSelectorState; dispatch: React.Dispatch<SelectorAction> }) {
  const key = toothKey(row, i);
  const on = (row === "top" ? state.top : state.bot).includes(i);
  const isSel = state.sel.includes(key);
  const k3d = state.kind[key] === "3d";
  const variant = state.sty[key];
  return (
    <g
      className="tg"
      transform={`translate(${t.dx || 0} 0)`}
      data-tooth={key}
      onClick={(e) => {
        e.stopPropagation();
        if (state.gapMode) return;
        if (state.tool === "teeth") dispatch({ type: "toggle-tooth", key });
      }}
    >
      <path className={`tooth-o${on ? " on" : ""}`} d={t.o} />
      <path className={`tooth${on ? ` on${k3d ? " s3" : ""}` : ""}${isSel ? " sel" : ""}`} data-r={row} data-i={i} d={t.i} />
      <path className="tooth-h" d={t.i} />
      {on && variant && <SpriteOverlay t={t} row={row} i={i} n={n} variant={variant} state={state} />}
      <text className="tnum" x={t.x} y={row === "top" ? t.y - t.h / 2 - 14 : t.y + t.h / 2 + 34} textAnchor="middle">
        {i + 1}
      </text>
    </g>
  );
}

function SpriteOverlay({ t, row, i, n, variant, state }: { t: ArchTooth; row: "top" | "bot"; i: number; n: number; variant: string; state: ToothSelectorState }) {
  const atlas = SPR2[variant] || SPR[variant];
  if (!atlas) return null;
  // Ver nota de fidelidade em sprites-data.ts: stride 3 (x,w,h; y=0) para
  // variantes "clássicas", stride 4 (x,y,w,h real) para open face/arofino/iced tips.
  const stride = atlasStride(variant);
  const entries = (atlas.length - 2) / stride;
  const idx = atlasTeethIndex(row, i, n, entries);
  const x = atlas[2 + idx * stride];
  const y0 = stride === 4 ? atlas[3 + idx * stride] : 0;
  const w = atlas[2 + idx * stride + (stride - 2)];
  const h = atlas[2 + idx * stride + (stride - 1)];
  const full = SPR[variant] || atlas;
  const key = toothKey(row, i);
  const enamel = state.ena[key];
  const openfaceMatch = /^openface_(\w+)$/.exec(variant);
  // As fotos de cada variante no atlas já vêm com a silhueta de capa
  // arredondada e um pouco de borda/fundo transparente ao redor — como os
  // dentes reais (`t.i`) têm formato diferente (mais pontudo nos caninos,
  // por exemplo), um overscan pequeno deixava esse fundo/borda aparecendo
  // como "sobra" sem textura nas pontas do dente. 0.22 estica a imagem
  // além do contorno visível o suficiente pra cobrir até os dentes mais
  // pontudos sem distorcer demais o padrão.
  const OB = 0.22;
  const bx = t.x - t.w / 2;
  const by = t.y - t.h / 2;
  const bw = t.w;
  const bh = t.h;
  const clipId = `ovc-${row}-${i}`;

  return (
    <g style={{ pointerEvents: "none" }} clipPath={`url(#${clipId})`}>
      <clipPath id={clipId}>
        <path d={t.i} />
      </clipPath>
      <svg
        x={bx - bw * OB}
        y={by - bh * OB}
        width={bw * (1 + 2 * OB)}
        height={bh * (1 + 2 * OB)}
        viewBox={`${x} ${y0} ${w} ${h}`}
        preserveAspectRatio="none"
      >
        <image href={spritePath(variant, state.metal, state.stones)} width={full[0]} height={full[1]} />
        {enamel && openfaceMatch && (
          <>
            <defs>
              <mask id={`enm-${row}-${i}`} style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x={0} y={0} width={full[0]} height={full[1]}>
                <image href={`/sprites/enamel_${openfaceMatch[1]}.webp`} width={full[0]} height={full[1]} />
              </mask>
            </defs>
            <rect width={full[0]} height={full[1]} fill={enamel} mask={`url(#enm-${row}-${i})`} />
            <image href={`/sprites/enamel_${openfaceMatch[1]}.webp`} width={full[0]} height={full[1]} style={{ mixBlendMode: "multiply" }} />
          </>
        )}
      </svg>
    </g>
  );
}

function GapsLayer({ state, dispatch }: { state: ToothSelectorState; dispatch: React.Dispatch<SelectorAction> }) {
  const pv = `gaps_${state.gtype}_${state.gfin}`;
  const mk = metKey(state.metal);
  return (
    <g id="sm-gaps">
      {(["top", "bot"] as const).map((row) =>
        Array.from({ length: 13 }, (_, j) => {
          const A = row === "top" ? ARCH_TOP[j] : ARCH_BOTTOM[j];
          const B = row === "top" ? ARCH_TOP[j + 1] : ARCH_BOTTOM[j + 1];
          if (!A || !B) return null;
          const idx = (row === "top" ? 0 : 13) + j;
          const m = GAPS.meta[idx];
          if (!m) return null;
          const H = (A.h + B.h) / 2;
          const top = (A.y - A.h / 2 + (B.y - B.h / 2)) / 2;
          const cxA = A.x + (A.dx || 0);
          const cxB = B.x + (B.dx || 0);
          const cx = cxA + m[0] * (cxB - cxA);
          const y0 = top + m[1] * H;
          const bh = (m[2] - m[1]) * H;
          const bw = m[3] * H;
          const key = toothKey(row, j);
          const applied = state.gaps[key];
          const variant = applied || pv;
          const atlas = GAPS.atl[variant as keyof typeof GAPS.atl];
          if (!atlas) return null;
          const gx = atlas[2 + idx * 4];
          const gy = atlas[3 + idx * 4];
          const gw = atlas[4 + idx * 4];
          const gh = atlas[5 + idx * 4];
          return (
            <g key={key} className={`gs${applied ? " has" : ""}`} data-gap={key}>
              <svg x={cx - bw / 2} y={y0} width={bw} height={bh} viewBox={`${gx} ${gy} ${gw} ${gh}`} preserveAspectRatio="none" className={applied ? "gbar" : "gprev gbar"}>
                <image href={`/sprites/${variant}__${mk}${stoneSuffix(variant, state.stones)}.webp`} width={atlas[0]} height={atlas[1]} />
              </svg>
              <rect
                className="gslot"
                x={cx - bw / 2 - 4}
                y={y0 - 2}
                width={bw + 8}
                height={bh + 4}
                rx={6}
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch({ type: "toggle-gap", key });
                }}
              />
            </g>
          );
        }),
      )}
    </g>
  );
}

function ToolDock({ state, dispatch, onPngUpload }: { state: ToothSelectorState; dispatch: React.Dispatch<SelectorAction>; onPngUpload: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  const tsel = state.tsel !== null ? state.texts[state.tsel] : null;
  const isel = state.isel !== null ? state.imgs[state.isel] : null;
  const TS = tsel ?? state.ts;

  return (
    <div className="sm-dock">
      {state.tool === "brush" && (
        <div className="sm-pop">
          <span className="sm-lbl">Color</span>
          <input type="color" value={state.ink} onChange={(e) => dispatch({ type: "set-ink", ink: e.target.value })} className="ink-in" />
          {INK_SWATCHES.map((c) => (
            <button key={c} type="button" className="sw" style={{ background: c }} onClick={() => dispatch({ type: "set-ink", ink: c })} />
          ))}
          <label className="sm-grp">
            <span className="sm-lbl">Size</span>
            <input type="range" min={4} max={40} value={state.sz} onChange={(e) => dispatch({ type: "set-brush-size", sz: Number(e.target.value) })} />
          </label>
        </div>
      )}
      {state.tool === "text" && (
        <div className="sm-pop">
          <input className="input sm-t" placeholder="Your text" value={TS.t} onChange={(e) => dispatch({ type: "set-text-field", field: "t", value: e.target.value })} />
          <span className="fsel">
            <select
              value={TS.font}
              onChange={(e) => {
                loadGoogleFont(e.target.value);
                dispatch({ type: "set-text-field", field: "font", value: e.target.value });
              }}
            >
              {GOOGLE_FONTS.map((f) => (
                <option key={f} value={f} style={{ fontFamily: `'${f}', sans-serif` }}>
                  {f}
                </option>
              ))}
            </select>
          </span>
          <span className="brush" role="group" aria-label="Style">
            <button type="button" className={TS.b ? "on" : ""} style={{ fontWeight: 800 }} onClick={() => dispatch({ type: "set-text-field", field: "b", value: !TS.b })}>
              B
            </button>
            <button type="button" className={TS.i ? "on" : ""} style={{ fontStyle: "italic" }} onClick={() => dispatch({ type: "set-text-field", field: "i", value: !TS.i })}>
              I
            </button>
            <button type="button" className={TS.u ? "on" : ""} style={{ textDecoration: "underline" }} onClick={() => dispatch({ type: "set-text-field", field: "u", value: !TS.u })}>
              U
            </button>
          </span>
          <label className="sm-grp">
            <span className="sm-lbl">Size</span>
            <input type="range" min={40} max={300} value={TS.size} onChange={(e) => dispatch({ type: "set-text-field", field: "size", value: Number(e.target.value) })} />
          </label>
          <input type="color" value={TS.c} onChange={(e) => dispatch({ type: "set-text-field", field: "c", value: e.target.value })} className="ink-in" />
          {tsel && (
            <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: "remove-text", index: state.tsel! })}>
              Delete text
            </button>
          )}
        </div>
      )}
      {isel && state.tool === "teeth" && (
        <div className="sm-pop">
          <label className="sm-grp">
            <span className="sm-lbl">PNG size</span>
            <input type="range" min={60} max={700} value={Math.round(isel.w)} onChange={(e) => dispatch({ type: "resize-image", index: state.isel!, w: Number(e.target.value) })} />
          </label>
          <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: "remove-image", index: state.isel! })}>
            Remove PNG
          </button>
        </div>
      )}
      <div className="sm-tools" role="toolbar" aria-label="Design tools">
        {(
          [
            ["teeth", "Select teeth"],
            ["brush", "Brush"],
            ["text", "Text"],
          ] as const
        ).map(([tool, label]) => (
          <button
            key={tool}
            type="button"
            className={`tb${state.tool === tool ? " on" : ""}`}
            title={label}
            aria-label={label}
            onClick={() => dispatch({ type: "set-tool", tool: state.tool === tool ? "teeth" : tool })}
          >
            <ToolIcon name={tool} />
          </button>
        ))}
        <label className="tb" title="Upload PNG" aria-label="Upload PNG" style={{ cursor: "pointer" }}>
          <ToolIcon name="png" />
          <input type="file" accept="image/png" hidden onChange={onPngUpload} />
        </label>
        <span className="tsep" />
        <button type="button" className="tb" title="Undo" aria-label="Undo" onClick={() => dispatch({ type: "undo" })}>
          <ToolIcon name="undo" />
        </button>
        <button type="button" className="tb" title="Clear all" aria-label="Clear all" onClick={() => dispatch({ type: "clear-all" })}>
          <ToolIcon name="clear" />
        </button>
      </div>
    </div>
  );
}

const ICONS: Record<string, string> = {
  teeth: "M5 3l14 8-6 1.5L10 19z",
  brush: "M4 20c2.5 0 4-1 4-3 0-1.2-.8-2-2-2s-2 .8-2 2c0 1-.5 2-1 3zM8 15L19 4a2 2 0 013 3L11 18",
  text: "M5 6V4h14v2M12 4v16M9 20h6",
  png: "M9 10a1.6 1.6 0 100-3.2 1.6 1.6 0 000 3.2z",
  undo: "M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3",
  clear: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
};

function ToolIcon({ name }: { name: string }) {
  if (name === "png") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x={3} y={4} width={18} height={16} rx={3} />
        <circle cx={9} cy={10} r={1.6} />
        <path d="M21 16l-5-5-8 9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}
