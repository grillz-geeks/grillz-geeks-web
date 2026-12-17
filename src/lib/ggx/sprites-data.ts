/**
 * Dados de estilo e sprites 3D do seletor "Design it" — porte literal de
 * `window.GGX_FAMS`/`GGX_STY`/`GGX_SPR`/`GGX_SPR2`/`GGX_GAPS`/`GGX_METKEY`/
 * `GGX_STN` do handoff `handoff/arcada/` (artefato "Área do Cliente — Grillz
 * Geeks (proposta visual v2)"). Os valores numéricos dos atlases vêm direto
 * de `data/GGX_SPR*.json`/`GGX_GAPS.json` do handoff — não foram recalculados.
 *
 * As imagens (`public/sprites/*.webp`) seguem a mesma convenção de nome do
 * handoff: `<variante>__<metal>[__<gema>].webp`.
 */

export type Metal = "yellow_gold" | "rose_gold" | "silver_925" | "white_gold" | "black";
export type Gem = "ruby" | "sapphire" | "emerald";
export type Finish = "polished" | "matte";

export const METALS: { key: Metal; label: string }[] = [
  { key: "yellow_gold", label: "Yellow gold" },
  { key: "rose_gold", label: "Rose gold" },
  { key: "silver_925", label: "Silver 925" },
  { key: "white_gold", label: "White gold" },
  { key: "black", label: "Black" },
];

export const STONES = ["Diamond", "Ruby", "Sapphire", "Emerald"] as const;

/** `GGX_METKEY`: rotulo de metal (como em STYLE.metal) -> chave do sprite. */
export function metKey(label: string): Metal {
  const l = String(label || "").toLowerCase();
  if (/rose/.test(l)) return "rose_gold";
  if (/white/.test(l)) return "white_gold";
  if (/silver/.test(l)) return "silver_925";
  if (/black/.test(l)) return "black";
  return "yellow_gold";
}

/** `GGX_STN`: só pavé/iced tips/gaps iced têm variante de pedra colorida; diamante não tem sufixo. */
export function stoneSuffix(variant: string, stone: string): string {
  const s = String(stone || "").toLowerCase();
  if (!/^(icedtips|gaps_iced|pave)/.test(variant)) return "";
  if (!/^(ruby|sapphire|emerald)$/.test(s)) return "";
  return "__" + s;
}

export function spritePath(variant: string, metal: string, stone: string): string {
  return `/sprites/${variant}__${metKey(metal)}${stoneSuffix(variant, stone)}.webp`;
}

export type StyleFamily = {
  id: string;
  grp: "Full caps" | "Open face";
  label: string;
  fin: Finish[];
  v: Partial<Record<Finish, string>>;
};

/** `GGX_FAMS` — porte literal. */
export const FAMILIES: StyleFamily[] = [
  { id: "polished", grp: "Full caps", label: "Polished", fin: ["polished"], v: { polished: "polished" } },
  { id: "honeycomb", grp: "Full caps", label: "Honeycomb", fin: ["polished"], v: { polished: "honeycomb" } },
  { id: "pave", grp: "Full caps", label: "Pavé", fin: ["polished"], v: { polished: "pave" } },
  { id: "openface_cruz", grp: "Open face", label: "Cross", fin: ["matte"], v: { matte: "openface_cruz" } },
  { id: "openface_estrela", grp: "Open face", label: "Star", fin: ["matte"], v: { matte: "openface_estrela" } },
  { id: "openface_coracao", grp: "Open face", label: "Heart", fin: ["matte"], v: { matte: "openface_coracao" } },
  { id: "openface_borboleta", grp: "Open face", label: "Butterfly", fin: ["matte"], v: { matte: "openface_borboleta" } },
  { id: "openface_flor", grp: "Open face", label: "Flower", fin: ["matte"], v: { matte: "openface_flor" } },
  { id: "arofino", grp: "Open face", label: "Thin rim", fin: ["polished", "matte"], v: { polished: "arofino_polished", matte: "arofino_matte" } },
  { id: "icedtips", grp: "Open face", label: "Iced tips", fin: ["polished", "matte"], v: { polished: "icedtips_polished", matte: "icedtips_matte" } },
];

export function familyOf(id: string): StyleFamily | undefined {
  return FAMILIES.find((f) => f.id === id);
}

/** rótulo de uma variante de estilo (ex: "icedtips_polished" -> "Iced tips (Polished)") — porte de `GGX_STYNAME`. */
export function styleLabel(variant: string): string {
  for (const f of FAMILIES) {
    for (const fin of Object.keys(f.v) as Finish[]) {
      if (f.v[fin] === variant) return f.fin.length > 1 ? `${f.label} (${fin === "matte" ? "Matte" : "Polished"})` : f.label;
    }
  }
  if (variant === "gaps_lisa_polished" || variant === "gaps_lisa_matte") return "Smooth gaps";
  if (variant === "gaps_iced_polished" || variant === "gaps_iced_matte") return "Iced gaps";
  return variant;
}

/**
 * Atlas de sprites por dente (GGX_SPR/GGX_SPR2): cada entrada é
 * `[W, H, (x,y,w,h) x 14]` — 14 dentes por arcada, metade superior metade
 * inferior do atlas vertical do PNG original (aqui 1 atlas por variante
 * cobre as duas arcadas, 14 posições cada — ver README do handoff).
 * Valores copiados literalmente de `data/GGX_SPR.json`/`GGX_SPR2.json`.
 */
type AtlasMap = Record<string, number[]>;

const SPR_FULL: AtlasMap = {
  polished: [1650, 122, 0, 96, 108, 96, 98, 120, 194, 92, 114, 286, 105, 122, 391, 105, 122, 496, 92, 114, 588, 98, 120, 686, 97, 108, 783, 95, 106, 878, 93, 116, 971, 83, 111, 1054, 79, 109, 1133, 77, 104, 1210, 77, 104, 1287, 82, 110, 1369, 92, 117, 1461, 94, 106, 1555, 95, 106],
  honeycomb: [1770, 128, 0, 103, 115, 103, 104, 127, 207, 98, 121, 305, 112, 128, 417, 112, 128, 529, 98, 121, 627, 104, 126, 731, 104, 115, 835, 102, 112, 937, 100, 123, 1037, 90, 118, 1127, 86, 116, 1213, 83, 111, 1296, 83, 111, 1379, 89, 117, 1468, 99, 124, 1567, 101, 113, 1668, 102, 113],
  pave: [1770, 128, 0, 103, 115, 103, 104, 127, 207, 98, 121, 305, 112, 128, 417, 112, 128, 529, 98, 121, 627, 104, 126, 731, 104, 115, 835, 102, 112, 937, 100, 123, 1037, 90, 118, 1127, 86, 116, 1213, 83, 111, 1296, 83, 111, 1379, 89, 117, 1468, 99, 124, 1567, 101, 113, 1668, 102, 113],
};

const OPENFACE_ATLAS = [1894, 157, 14, 14, 97, 111, 125, 14, 98, 125, 237, 14, 91, 119, 342, 14, 108, 129, 464, 14, 108, 129, 586, 14, 91, 118, 691, 14, 98, 125, 803, 14, 96, 110, 913, 14, 94, 107, 1021, 14, 92, 121, 1127, 14, 81, 113, 1222, 14, 76, 111, 1312, 14, 72, 106, 1398, 14, 72, 106, 1484, 14, 78, 113, 1576, 14, 91, 121, 1681, 14, 92, 108, 1787, 14, 93, 106];

const OPENFACE_LIKE = ["openface_cruz", "openface_estrela", "openface_coracao", "openface_borboleta", "openface_flor", "arofino_polished", "arofino_matte", "icedtips_polished", "icedtips_matte"];
for (const k of OPENFACE_LIKE) {
  SPR_FULL[k] = OPENFACE_ATLAS;
}

/**
 * No handoff, `GGX_SPR`/`GGX_SPR2` tem dois formatos diferentes de atlas
 * conforme a variante: as "clássicas" (honeycomb/pave/...) guardam trincas
 * (x, w, h) com y implícito 0; as "open face"/thin rim/iced tips (tabela
 * `N` do `styles-sprites.js`) guardam quadras reais (x, y, w, h). "Polished"
 * também usa quadras reais — tem override próprio em `SPR2` (crop mais
 * justo, com y real) nesse mesmo formato de 4 números, embora não seja
 * "open face". O código original do `GGX_ADDOV` lê sempre em passo 4 — o
 * que funciona por acaso para as primeiras posições das variantes
 * clássicas e produz lixo (ou nada, silenciosamente) nas demais. Aqui
 * diferenciamos os formatos explicitamente em vez de reproduzir esse bug.
 */
const STRIDE4_VARIANTS = new Set([...OPENFACE_LIKE, "polished"]);
export function atlasStride(variant: string): 3 | 4 {
  return STRIDE4_VARIANTS.has(variant) ? 4 : 3;
}

/** `GGX_SPR2` (hit-area/crop mais justo) — diamond_cut/etc herdados não usados aqui; polished tem o seu próprio. */
export const SPR: AtlasMap = SPR_FULL;
export const SPR2: AtlasMap = { ...SPR_FULL, polished: [1650, 122, 14, 14, 68, 80, 110, 14, 70, 92, 208, 14, 64, 87, 300, 14, 77, 94, 405, 14, 77, 94, 510, 14, 64, 87, 602, 14, 70, 92, 700, 14, 69, 80, 797, 14, 67, 78, 892, 14, 65, 89, 985, 14, 56, 83, 1068, 14, 51, 81, 1147, 14, 49, 77, 1224, 14, 49, 77, 1301, 14, 54, 83, 1383, 14, 64, 89, 1475, 14, 66, 78, 1569, 14, 67, 78] };

/** `GGX_GAPS` — porte literal de `data/GGX_GAPS.json`. */
export const GAPS = {
  meta: [
    [0.472, 0.2098, 0.9856, 0.1954], [0.501, 0.2158, 0.9809, 0.1858], [0.589, 0.0258, 0.9536, 0.1753], [0.5079, 0.0346, 0.9194, 0.1567], [0.5241, 0.0489, 0.9556, 0.1511], [0.4679, 0.0611, 0.9869, 0.1485], [0.5166, 0.1027, 0.9916, 0.1426], [0.5627, 0.0551, 0.989, 0.1498], [0.5106, 0.0447, 0.9575, 0.1521], [0.5309, 0.0509, 0.9028, 0.1574], [0.4476, 0.0698, 0.9225, 0.1757], [0.5168, 0.2174, 0.9783, 0.1848], [0.5433, 0.2006, 0.9799, 0.1948], [0.513, 0.0653, 0.8381, 0.1932], [0.5962, 0.0831, 1.0375, 0.1823], [0.5208, 0.101, 1.024, 0.1635], [0.5408, 0.0559, 1.021, 0.1585], [0.519, 0.0293, 0.8439, 0.1268], [0.5316, 0.0304, 0.8557, 0.1316], [0.5154, 0.0339, 0.862, 0.1354], [0.4964, 0.0276, 0.8518, 0.1307], [0.4744, 0.0467, 0.8364, 0.1215], [0.5042, 0.0981, 1.0263, 0.1627], [0.5137, 0.1054, 1.0257, 0.1748], [0.4399, 0.087, 1.0435, 0.1848], [0.4908, 0.045, 0.8069, 0.1799],
  ] as number[][],
  atl: {
    gaps_lisa_polished: [1006, 224, 6, 6, 34, 135, 46, 6, 34, 140, 86, 6, 34, 180, 126, 6, 34, 192, 166, 6, 34, 204, 206, 6, 34, 212, 246, 6, 34, 212, 286, 6, 34, 212, 326, 6, 34, 204, 366, 6, 34, 184, 406, 6, 34, 165, 446, 6, 34, 140, 486, 6, 34, 136, 526, 6, 34, 136, 566, 6, 34, 178, 606, 6, 34, 192, 646, 6, 34, 207, 686, 6, 26, 167, 718, 6, 26, 163, 750, 6, 26, 159, 782, 6, 26, 164, 814, 6, 26, 169, 846, 6, 34, 194, 886, 6, 34, 179, 926, 6, 34, 176, 966, 6, 34, 144] as number[],
    gaps_lisa_matte: [1006, 224, 6, 6, 34, 135, 46, 6, 34, 140, 86, 6, 34, 180, 126, 6, 34, 192, 166, 6, 34, 204, 206, 6, 34, 212, 246, 6, 34, 212, 286, 6, 34, 212, 326, 6, 34, 204, 366, 6, 34, 184, 406, 6, 34, 165, 446, 6, 34, 140, 486, 6, 34, 136, 526, 6, 34, 136, 566, 6, 34, 178, 606, 6, 34, 192, 646, 6, 34, 207, 686, 6, 26, 167, 718, 6, 26, 163, 750, 6, 26, 159, 782, 6, 26, 164, 814, 6, 26, 169, 846, 6, 34, 194, 886, 6, 34, 179, 926, 6, 34, 176, 966, 6, 34, 144] as number[],
    gaps_iced_polished: [1006, 224, 6, 6, 34, 135, 46, 6, 34, 140, 86, 6, 34, 180, 126, 6, 34, 192, 166, 6, 34, 204, 206, 6, 34, 212, 246, 6, 34, 212, 286, 6, 34, 212, 326, 6, 34, 204, 366, 6, 34, 184, 406, 6, 34, 165, 446, 6, 34, 140, 486, 6, 34, 136, 526, 6, 34, 136, 566, 6, 34, 178, 606, 6, 34, 192, 646, 6, 34, 207, 686, 6, 26, 167, 718, 6, 26, 163, 750, 6, 26, 159, 782, 6, 26, 164, 814, 6, 26, 169, 846, 6, 34, 194, 886, 6, 34, 179, 926, 6, 34, 176, 966, 6, 34, 144] as number[],
    gaps_iced_matte: [1006, 224, 6, 6, 34, 135, 46, 6, 34, 140, 86, 6, 34, 180, 126, 6, 34, 192, 166, 6, 34, 204, 206, 6, 34, 212, 246, 6, 34, 212, 286, 6, 34, 212, 326, 6, 34, 204, 366, 6, 34, 184, 406, 6, 34, 165, 446, 6, 34, 140, 486, 6, 34, 136, 526, 6, 34, 136, 566, 6, 34, 178, 606, 6, 34, 192, 646, 6, 34, 207, 686, 6, 26, 167, 718, 6, 26, 163, 750, 6, 26, 159, 782, 6, 26, 164, 814, 6, 26, 169, 846, 6, 34, 194, 886, 6, 34, 179, 926, 6, 34, 176, 966, 6, 34, 144] as number[],
  },
};

export type GapVariant = "gaps_lisa_polished" | "gaps_lisa_matte" | "gaps_iced_polished" | "gaps_iced_matte";

export function gapVariant(type: "lisa" | "iced", fin: Finish): GapVariant {
  return `gaps_${type}_${fin}` as GapVariant;
}
