/**
 * Versões de design + comentários com "pins" sobre a arcada — porte de
 * `seedDesign`/`getDesign`/`DESIGNS` do artefato Admin aprovado.
 *
 * Como no artefato: isso não é persistido (não existe esse dado no
 * Supabase ainda), é calculado a partir do próprio pedido na hora de abrir
 * a tela — um pedido "Em design" tem só o primeiro sketch, "Aguardando
 * aprovação" já tem 3 versões (a última com pedras), os demais têm 2.
 */
import type { MockOrder, OrderStage } from "./admin";
import type { ArchMetal } from "../ggx/mouth";

export type DesignArch = { a: "top" | "bottom"; n: number; m: ArchMetal; s: boolean };
export type DesignVersion = { id: string; note: string; date: string; arches: DesignArch[] };
export type DesignPin = {
  id: string;
  n: number;
  ver: string;
  x: number;
  y: number;
  text: string;
  author: string;
  resolved: boolean;
  date?: string;
  replies?: { author: string; text: string }[];
};
export type OrderDesign = { versions: DesignVersion[]; pins: DesignPin[] };

/** Estágios em que o pedido ainda não tem nenhuma versão de design. */
const NO_DESIGN_STAGES: OrderStage[] = ["newRequest"];

export function seedDesign(order: MockOrder): OrderDesign | null {
  if (NO_DESIGN_STAGES.includes(order.stage)) return null;

  const text = (order.project + " " + order.items.map((i) => i.label).join(" ")).toLowerCase();
  const metal: ArchMetal = /ros[eé]/.test(text) ? "rose" : /prata|silver/.test(text) ? "silver" : "gold";
  const both = /topo e fundo|duplo|completo|cole[çc][aã]o|campanha|c[aá]psula/.test(text);

  function arches(n: number, s: boolean): DesignArch[] {
    const a: DesignArch[] = [{ a: "top", n, m: metal, s }];
    if (both) a.push({ a: "bottom", n, m: metal, s });
    return a;
  }

  const versions: DesignVersion[] = [{ id: "v1", note: "Initial sketch", date: "2026-10-22", arches: arches(4, false) }];
  if (order.stage !== "inDesign") versions.push({ id: "v2", note: "Refined proportions", date: "2026-10-25", arches: arches(6, false) });
  if (order.stage === "awaitingApproval") versions.push({ id: "v3", note: "Final with stones & finish", date: "2026-10-28", arches: arches(6, true) });

  const pins: DesignPin[] = [];
  if (order.stage === "needsRevision" || order.stage === "awaitingApproval") {
    pins.push({
      id: order.id + "-p1",
      n: 1,
      ver: "v2",
      x: 34,
      y: 46,
      text: "Make the canines a bit longer",
      author: order.client,
      resolved: order.stage === "awaitingApproval",
      date: "2026-10-27",
    });
  }

  return { versions, pins };
}
