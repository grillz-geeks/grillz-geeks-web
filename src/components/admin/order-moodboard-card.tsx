import type { MockOrder } from "@/lib/mock/admin";

/** Dicas de estilo encontradas no texto do pedido — porte do bloco moodboard do artefato. */
function moodTiles(order: MockOrder): [string, string][] {
  const text = `${order.project} ${order.items.map((i) => i.label).join(" ")} ${order.clientNote ?? ""}`.toLowerCase();
  const tiles: [string, string][] = [];

  if (/ouro ros[eé]|rose/.test(text)) tiles.push(["Rose gold", "linear-gradient(135deg,#ffe0d6,#da9b90)"]);
  else if (/ouro|gold|18k/.test(text)) tiles.push(["Gold", "linear-gradient(135deg,#f7e6a8,#e4b85c)"]);
  if (/prata|silver/.test(text)) tiles.push(["Silver", "linear-gradient(135deg,#f6f8fc,#b3bccb)"]);
  if (/espelhad|mirror/.test(text)) tiles.push(["Mirror finish", "linear-gradient(135deg,#fff,#c8d3ee 60%,#fff)"]);
  if (/fosco|matte/.test(text)) tiles.push(["Matte", "linear-gradient(135deg,#e7e3da,#bdb6a6)"]);
  if (/zirc[oô]n|zircon|pedra|stone/.test(text)) tiles.push(["Zirconia", "radial-gradient(circle at 30% 30%,#fff,#d3f0f6 55%,#9ed9ea)"]);
  if (/minimalis/.test(text)) tiles.push(["Minimalist", "linear-gradient(135deg,#eceffb,#dfe5f7)"]);

  return tiles;
}

/**
 * Moodboard — pequenos quadrados de estilo detectados no texto do pedido
 * (metal, acabamento, pedra). Porte literal do bloco "Style & references"
 * do artefato (.mood, ver admin-theme.css). Só aparece quando há alguma
 * pista no texto — não inventa estilo nenhum.
 */
export function OrderMoodboardCard({ order }: { order: MockOrder }) {
  const tiles = moodTiles(order);
  if (!tiles.length) return null;

  return (
    <div className="card">
      <div className="card-header">
        <p className="card-title">Style &amp; references</p>
        <p className="card-description">Mood picked by the client in the briefing.</p>
      </div>
      <div className="mood">
        {tiles.map(([label, gradient]) => (
          <div key={label} style={{ background: gradient }}>
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
