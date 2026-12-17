/**
 * Estimativa de preço do seletor "Design it" — porte literal de `RATE`/
 * `counts()` em `design-it-wizard.js` do handoff `handoff/arcada/`.
 * Peça lisa R$18, peça 3D esculpida R$40–80 (faixa). PNG/texto livre no
 * design marca `custom: true` — sem preview de preço (orçado pelo designer).
 */
import type { ToothSelectorState } from "./tooth-selector-state";

export const RATE = { flat: 18, s3min: 40, s3max: 80 };

export type DesignEstimate = { f: number; d: number; lo: number; hi: number; custom: boolean };

export function estimate(sel: ToothSelectorState): DesignEstimate {
  let f = 0;
  let d = 0;
  (["top", "bot"] as const).forEach((row) => {
    sel[row].forEach((i) => {
      if (sel.kind[`${row}${i}`] === "3d") d++;
      else f++;
    });
  });
  f += Object.keys(sel.gaps).length;
  if (sel.imgs.length || sel.texts.length) {
    return { f: 0, d: 0, lo: 0, hi: 0, custom: true };
  }
  return { f, d, lo: f * RATE.flat + d * RATE.s3min, hi: f * RATE.flat + d * RATE.s3max, custom: false };
}

export function money(n: number): string {
  return "R$" + n.toLocaleString("en-US");
}
