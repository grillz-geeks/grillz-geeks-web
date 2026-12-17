/**
 * Estado do seletor "Design it" — porte da variável `SEL`/`STYLE` de
 * `design-it-wizard.js` do handoff `handoff/arcada/`, como `useReducer`
 * em vez de globais mutáveis no DOM. Os nomes de campo seguem o handoff
 * de propósito, para facilitar comparar com o artefato original.
 */
import { ARCH_BOTTOM, ARCH_TOP } from "./arch-data";
import { familyOf, gapVariant, type Finish } from "./sprites-data";

export type Stroke = { c: string; w: number; d: string };
export type ImgArt = { src: string; x: number; y: number; w: number; h: number };
export type TextArt = { t: string; font: string; size: number; b: boolean; i: boolean; u: boolean; c: string; x: number; y: number };

export type ToothSelectorState = {
  top: number[];
  bot: number[];
  sel: string[];
  kind: Record<string, "flat" | "3d">;
  sty: Record<string, string>;
  gaps: Record<string, string>;
  gapMode: boolean;
  fam: string;
  gtype: "lisa" | "iced";
  gfin: Finish;
  ena: Record<string, string>;
  strokes: Stroke[];
  imgs: ImgArt[];
  texts: TextArt[];
  isel: number | null;
  tsel: number | null;
  tool: "teeth" | "brush" | "text";
  brush: "flat" | "3d";
  ink: string;
  sz: number;
  ts: { t: string; font: string; size: number; b: boolean; i: boolean; u: boolean; c: string };
  hist: ("s" | "i" | "t")[];
  metal: string;
  finish: "Polished" | "Matte";
  stones: string;
};

export const INITIAL_SELECTOR_STATE: ToothSelectorState = {
  top: [],
  bot: [],
  sel: [],
  kind: {},
  sty: {},
  gaps: {},
  gapMode: false,
  fam: "",
  gtype: "lisa",
  gfin: "polished",
  ena: {},
  strokes: [],
  imgs: [],
  texts: [],
  isel: null,
  tsel: null,
  tool: "teeth",
  brush: "flat",
  ink: "#0c2266",
  sz: 14,
  ts: { t: "Text", font: "Pacifico", size: 120, b: false, i: false, u: false, c: "#0c2266" },
  hist: [],
  metal: "Yellow gold",
  finish: "Polished",
  stones: "Diamond",
};

export type ToothKey = `top${number}` | `bot${number}`;

export function toothKey(row: "top" | "bot", i: number): ToothKey {
  return `${row}${i}` as ToothKey;
}

export function parseToothKey(k: string): { row: "top" | "bot"; i: number } {
  const row = k.startsWith("top") ? "top" : "bot";
  return { row, i: Number(k.slice(row.length)) };
}

export type SelectorAction =
  | { type: "quick-select"; which: "top" | "bot" | "both" | "none" }
  | { type: "toggle-tooth"; key: string }
  | { type: "apply-family"; familyId: string }
  | { type: "set-finish"; finish: "Polished" | "Matte" }
  | { type: "set-metal"; metal: string }
  | { type: "set-stones"; stones: string }
  | { type: "toggle-gap-mode" }
  | { type: "remove-all-gaps" }
  | { type: "set-gap-type"; gtype: "lisa" | "iced" }
  | { type: "set-gap-finish"; gfin: Finish }
  | { type: "toggle-gap"; key: string }
  | { type: "set-enamel"; color: string | null }
  | { type: "clear-selection" }
  | { type: "remove-style" }
  | { type: "deselect-all" }
  | { type: "set-tool"; tool: "teeth" | "brush" | "text" }
  | { type: "set-brush"; brush: "flat" | "3d" }
  | { type: "set-ink"; ink: string }
  | { type: "set-brush-size"; sz: number }
  | { type: "add-stroke"; stroke: Stroke }
  | { type: "add-image"; img: ImgArt }
  | { type: "select-image"; index: number | null }
  | { type: "move-image"; index: number; x: number; y: number }
  | { type: "resize-image"; index: number; w: number }
  | { type: "remove-image"; index: number }
  | { type: "set-text-field"; field: keyof ToothSelectorState["ts"]; value: string | number | boolean }
  | { type: "add-text"; text: TextArt }
  | { type: "select-text"; index: number | null }
  | { type: "move-text"; index: number; x: number; y: number }
  | { type: "update-text"; index: number; text: string }
  | { type: "remove-text"; index: number }
  | { type: "undo" }
  | { type: "clear-all" };

function countsPair(sel: string[]) {
  const rows: Record<"top" | "bot", number[]> = { top: [], bot: [] };
  sel.forEach((k) => {
    const { row, i } = parseToothKey(k);
    rows[row].push(i);
  });
  return rows;
}

export function selectorReducer(state: ToothSelectorState, action: SelectorAction): ToothSelectorState {
  switch (action.type) {
    case "quick-select": {
      const { which } = action;
      if (which === "none") return { ...state, sel: [], gapMode: false };
      const rows: ("top" | "bot")[] = which === "both" ? ["top", "bot"] : [which];
      const archRows = { top: ARCH_TOP, bot: ARCH_BOTTOM };
      const allOn = rows.every((r) => archRows[r].every((_, i) => state.sel.includes(toothKey(r, i))));
      let sel = state.sel.slice();
      rows.forEach((r) => {
        archRows[r].forEach((_, i) => {
          const k = toothKey(r, i);
          if (allOn) sel = sel.filter((x) => x !== k);
          else if (!sel.includes(k)) sel.push(k);
        });
      });
      return { ...state, sel, gapMode: false };
    }
    case "toggle-tooth": {
      const has = state.sel.includes(action.key);
      return { ...state, sel: has ? state.sel.filter((k) => k !== action.key) : [...state.sel, action.key] };
    }
    case "apply-family": {
      const fam = familyOf(action.familyId);
      if (!fam) return state;
      const fin: Finish = fam.fin.includes(state.finish.toLowerCase() as Finish) ? (state.finish.toLowerCase() as Finish) : fam.fin[0];
      const variant = fam.v[fin];
      let next = { ...state, fam: fam.id, finish: (fin === "matte" ? "Matte" : "Polished") as "Polished" | "Matte", gapMode: false };
      if (state.sel.length && variant) next = applyVariantToSelection(next, variant);
      return next;
    }
    case "set-finish": {
      const fam = familyOf(state.fam);
      let next = { ...state, finish: action.finish };
      if (fam && state.sel.length) {
        const variant = fam.v[action.finish.toLowerCase() as Finish];
        if (variant) next = applyVariantToSelection(next, variant);
      }
      return next;
    }
    case "set-metal":
      return { ...state, metal: action.metal };
    case "set-stones":
      return { ...state, stones: action.stones };
    case "toggle-gap-mode": {
      const gapMode = !state.gapMode;
      return { ...state, gapMode, sel: gapMode ? [] : state.sel, fam: gapMode ? "" : state.fam };
    }
    case "remove-all-gaps":
      return { ...state, gaps: {}, gapMode: false };
    case "set-gap-type": {
      const gaps: Record<string, string> = {};
      Object.keys(state.gaps).forEach((k) => (gaps[k] = gapVariant(action.gtype, state.gfin)));
      return { ...state, gtype: action.gtype, gaps };
    }
    case "set-gap-finish": {
      const gaps: Record<string, string> = {};
      Object.keys(state.gaps).forEach((k) => (gaps[k] = gapVariant(state.gtype, action.gfin)));
      return { ...state, gfin: action.gfin, gaps };
    }
    case "toggle-gap": {
      const gaps = { ...state.gaps };
      if (gaps[action.key]) delete gaps[action.key];
      else gaps[action.key] = gapVariant(state.gtype, state.gfin);
      return { ...state, gaps };
    }
    case "set-enamel": {
      const ena = { ...state.ena };
      state.sel.forEach((k) => {
        if (/^openface_/.test(state.sty[k] || "")) {
          if (action.color) ena[k] = action.color;
          else delete ena[k];
        }
      });
      return { ...state, ena };
    }
    case "clear-selection":
      return { ...state, sel: [] };
    case "remove-style":
      return applyVariantToSelection(state, null);
    case "deselect-all":
      return { ...state, sel: [], gapMode: false, fam: "" };
    case "set-tool":
      return { ...state, tool: action.tool, isel: action.tool === "brush" || action.tool === "text" ? null : state.isel, tsel: action.tool === "text" ? state.tsel : null };
    case "set-brush":
      return { ...state, brush: action.brush };
    case "set-ink":
      return { ...state, ink: action.ink };
    case "set-brush-size":
      return { ...state, sz: action.sz };
    case "add-stroke":
      return { ...state, strokes: [...state.strokes, action.stroke], hist: [...state.hist, "s"] };
    case "add-image":
      return { ...state, imgs: [...state.imgs, action.img], isel: state.imgs.length, tsel: null, hist: [...state.hist, "i"] };
    case "select-image":
      return { ...state, isel: action.index, tsel: action.index === null ? state.tsel : null };
    case "move-image": {
      const imgs = state.imgs.map((m, idx) => (idx === action.index ? { ...m, x: action.x, y: action.y } : m));
      return { ...state, imgs };
    }
    case "resize-image": {
      const imgs = state.imgs.map((m, idx) => (idx === action.index ? { ...m, w: action.w, h: action.w * (m.h / m.w) } : m));
      return { ...state, imgs };
    }
    case "remove-image":
      return { ...state, imgs: state.imgs.filter((_, idx) => idx !== action.index), isel: null };
    case "set-text-field": {
      const ts = { ...state.ts, [action.field]: action.value };
      if (state.tsel === null) return { ...state, ts };
      const texts = state.texts.map((t, idx) => (idx === state.tsel ? { ...t, [action.field]: action.value } : t));
      return { ...state, ts, texts };
    }
    case "add-text":
      return { ...state, texts: [...state.texts, action.text], tsel: state.texts.length, isel: null, hist: [...state.hist, "t"] };
    case "select-text":
      return { ...state, tsel: action.index, isel: action.index === null ? state.isel : null };
    case "move-text": {
      const texts = state.texts.map((t, idx) => (idx === action.index ? { ...t, x: action.x, y: action.y } : t));
      return { ...state, texts };
    }
    case "update-text": {
      const texts = state.texts.map((t, idx) => (idx === action.index ? { ...t, t: action.text } : t));
      return { ...state, texts };
    }
    case "remove-text":
      return { ...state, texts: state.texts.filter((_, idx) => idx !== action.index), tsel: null };
    case "undo": {
      const h = state.hist.slice();
      const last = h.pop();
      if (last === "s") return { ...state, strokes: state.strokes.slice(0, -1), hist: h };
      if (last === "i") return { ...state, imgs: state.imgs.slice(0, -1), isel: null, hist: h };
      if (last === "t") return { ...state, texts: state.texts.slice(0, -1), tsel: null, hist: h };
      return state;
    }
    case "clear-all":
      return { ...INITIAL_SELECTOR_STATE, metal: state.metal, finish: state.finish, stones: state.stones };
    default:
      return state;
  }
}

function applyVariantToSelection(state: ToothSelectorState, variant: string | null): ToothSelectorState {
  const sty = { ...state.sty };
  const kind = { ...state.kind };
  const ena = { ...state.ena };
  const { top, bot } = countsPair([...state.top.map((i) => toothKey("top", i)), ...state.bot.map((i) => toothKey("bot", i))]);
  const topSet = new Set(top);
  const botSet = new Set(bot);
  state.sel.forEach((k) => {
    const { row, i } = parseToothKey(k);
    if (variant) {
      sty[k] = variant;
      kind[k] = kind[k] || state.brush || "flat";
      (row === "top" ? topSet : botSet).add(i);
      if (!/^openface_/.test(variant)) delete ena[k];
    } else {
      delete sty[k];
      delete kind[k];
      delete ena[k];
      (row === "top" ? topSet : botSet).delete(i);
    }
  });
  return { ...state, sty, kind, ena, top: Array.from(topSet).sort((a, b) => a - b), bot: Array.from(botSet).sort((a, b) => a - b) };
}

/** `counts()`/`F.estimate` precisa só de `top`/`bot`/`kind`/`gaps`/`imgs`/`texts` — exportado via `ToothSelectorState` já cobre isso. */
