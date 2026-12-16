/**
 * Perfis de medidas e molde do cliente — porte de `measStore`/`moldImg`
 * do artefato Admin aprovado. Só clientes recorrentes têm perfil salvo por
 * enquanto (o avulso ainda não passou por uma medição) — mesma regra do
 * artefato. É só leitura aqui (o pedido escolhe qual perfil usar); criar/
 * editar perfil é uma tela própria em Clientes → aba "Measurements & mold".
 */
import type { MockClient } from "./admin";

export type MeasurementImage = { src: string; name: string };

export type MeasurementProfile = {
  id: string;
  name: string;
  up: string;
  lo: string;
  ht: string;
  date: string;
  mold: string;
  notes: string;
  imgs: MeasurementImage[];
};

/** Imagem de molde fictícia (um "boca" esquemática) — só placeholder visual, sem dado real. */
export function moldImage(i: number) {
  const palettes: [string, string][] = [
    ["#f6b3bd", "#d6798c"],
    ["#cfe3f6", "#7fa8d8"],
    ["#d9f0d0", "#7fb36a"],
  ];
  const [fill, stroke] = palettes[i % 3];
  let marks = "";
  for (let k = 0; k < 9; k++) {
    const a = Math.PI * (0.12 + (0.76 * k) / 8);
    const x = 80 - 50 * Math.cos(a);
    const y = 92 - 52 * Math.sin(a);
    marks += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="8" fill="${stroke}" opacity=".55"/>`;
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="#eef1fb"/>` +
    `<path d="M18 98 C14 22 146 22 142 98 L116 98 C118 52 42 52 44 98Z" fill="${fill}" stroke="${stroke}" stroke-width="3"/>${marks}` +
    `<text x="80" y="114" text-anchor="middle" font-family="monospace" font-size="8" fill="#5b6a9a">MOLD ${i + 1}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const recurrentProfiles: MeasurementProfile[] = [
  { id: "m1", name: "Owner — main set", up: "48", lo: "44", ht: "9", date: "2026-09-12", mold: "Received", notes: "Impression from the first order.", imgs: [{ src: moldImage(0), name: "mold-1.jpg" }, { src: moldImage(1), name: "mold-2.jpg" }] },
  { id: "m2", name: "Model — campaign shoot", up: "46", lo: "42", ht: "8", date: "2026-10-04", mold: "Digital scan", notes: "Used for the lookbook pieces.", imgs: [{ src: moldImage(2), name: "scan-front.jpg" }] },
];

export function measurementProfilesFor(client: MockClient): MeasurementProfile[] {
  return client.segment === "recurrent" ? recurrentProfiles : [];
}

/** Perfis fictícios para a tela "Account details" (ver src/components/client-area/measurements-editor.tsx). */
export const defaultMeasurementProfiles: MeasurementProfile[] = recurrentProfiles;
