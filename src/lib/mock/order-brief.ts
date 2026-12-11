/**
 * Ficha do pedido ("Order brief") — o que o designer deve seguir: dentes,
 * arcada, metal/acabamento/pedra, como o cliente passou o briefing e a
 * estimativa de preço pro cliente. Porte literal de `FICHAS`/`fichaOf`/
 * `fichaEst` do artefato Admin aprovado.
 *
 * Dados fictícios — mesma lógica das outras tabelas em `admin.ts`: alguns
 * pedidos têm ficha definida à mão (mais rica), os demais caem num cálculo
 * de fallback a partir da lista de itens do pedido.
 */
import type { MockOrder } from "./admin";
import type { ArchMetal, MouthConfig } from "../ggx/mouth";

export type OrderBriefArch = "Top" | "Bottom" | "Top & Bottom";
export type OrderBriefRefKind = "drawing" | "upload" | "mockup";

export type OrderBrief = {
  /** peças lisas (gravação simples) */
  flat: number;
  /** peças esculpidas em 3D (mais caras) */
  d3: number;
  teeth: number;
  arch: OrderBriefArch;
  metal: string;
  finish: string;
  stones: string;
  via: string;
  ref: OrderBriefRefKind;
  refs: number;
  brief: string;
};

const ORDER_BRIEFS: Record<string, OrderBrief> = {
  "1234": { flat: 9, d3: 3, teeth: 12, arch: "Top & Bottom", metal: "Gold", finish: "Mirror", stones: "Zirconia", via: "Selector", ref: "upload", refs: 3, brief: "Collection capsule for a brand launch. Clean lines, warm gold, small stones on the canines." },
  "1235": { flat: 4, d3: 2, teeth: 6, arch: "Top", metal: "Silver", finish: "Mirror", stones: "None", via: "Described in text", ref: "mockup", refs: 2, brief: "Infinity symbol across the front six, minimalist, silver with mirror finish." },
  "1236": { flat: 4, d3: 0, teeth: 4, arch: "Top", metal: "Silver", finish: "Matte", stones: "None", via: "Selector", ref: "drawing", refs: 0, brief: "" },
  "1240": { flat: 1, d3: 1, teeth: 2, arch: "Bottom", metal: "Rose gold", finish: "Satin", stones: "Diamond", via: "Described in text", ref: "mockup", refs: 1, brief: "Two bottom fangs, rose gold, one small diamond each." },
};

export function briefOf(order: MockOrder): OrderBrief {
  const defined = ORDER_BRIEFS[order.id];
  if (defined) return defined;
  const n = Math.max(2, order.items.length * 4);
  const refKinds: OrderBriefRefKind[] = ["drawing", "upload", "mockup"];
  const refKind = refKinds[(parseInt(order.id.replace(/\D/g, ""), 10) || 0) % 3];
  return {
    flat: n,
    d3: 0,
    teeth: n,
    arch: n > 8 ? "Top & Bottom" : "Top",
    metal: "Gold",
    finish: "Mirror",
    stones: "None",
    via: "Selector",
    ref: refKind,
    refs: order.items.length ? 2 : 0,
    brief: "",
  };
}

/** Monta a config da arcada (metal/contagem/pedra) a partir da ficha — porte de `orderMouth`. */
export function briefMouthConfig(brief: OrderBrief): MouthConfig {
  const metal: ArchMetal = /rose/i.test(brief.metal) ? "rose" : /silver/i.test(brief.metal) ? "silver" : "gold";
  const stone = brief.stones !== "None";
  const both = brief.arch === "Top & Bottom";
  const per = Math.max(2, Math.min(12, both ? Math.round(brief.teeth / 2) : brief.teeth));
  const config: MouthConfig = {};
  if (brief.arch === "Top" || both) config.top = { n: per, m: metal, s: stone };
  if (brief.arch === "Bottom" || both) config.bottom = { n: per, m: metal, s: stone };
  return config;
}

/** Faixa de estimativa pro cliente: peça lisa R$18, 3D R$40–80. */
export function briefEstimate(brief: OrderBrief) {
  const lo = brief.flat * 18 + brief.d3 * 40;
  const hi = brief.flat * 18 + brief.d3 * 80;
  const fmt = (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(v);
  return lo === hi ? fmt(lo) : `${fmt(lo)} – ${fmt(hi)}`;
}
