/**
 * Decoração de "pixels se dissolvendo" usada na borda da sidebar (e em
 * outros blocos) no visual novo da plataforma. Portado do gerador em
 * JavaScript dos artefatos aprovados pela Thais (mesmo algoritmo,
 * reescrito em React — aqui não precisa de JS no navegador porque o
 * padrão é determinístico a partir da `seed`, então já sai certo no
 * primeiro render).
 */

type PixelEdgeMode = "corner" | "down" | "right" | "left";

type PixelEdgeProps = {
  mode?: PixelEdgeMode;
  cols?: number;
  rows?: number;
  size?: number;
  gap?: boolean;
  fill?: string;
  accent?: string;
  seed?: number;
  solid?: boolean;
  className?: string;
};

/** Gerador pseudo-aleatório determinístico (mesmo LCG do artefato original). */
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function PixelEdge({
  mode = "down",
  cols = 24,
  rows = 8,
  size = 11,
  gap = false,
  fill = "#eceffb",
  accent = "",
  seed = 7,
  solid = true,
  className,
}: PixelEdgeProps) {
  const rng = createRng(seed);
  const rects: React.ReactNode[] = [];

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const t =
        mode === "corner"
          ? ((1 - x / cols) + (y + 1) / rows) / 2
          : mode === "down"
            ? (y + 1) / rows
            : mode === "right"
              ? (x + 1) / cols
              : 1 - x / cols;
      let p = Math.pow(t, gap ? 2.3 : 1.9) * (gap ? 0.8 : 1);
      if (mode === "down" && y === rows - 1 && solid) p = 1;
      if (rng() > p) continue;

      const big = rng() > 0.4;
      const s = big ? (gap ? size * 0.78 : size) : gap ? size * 0.4 : size * 0.52;
      const off = (size - s) / 2;
      const color = accent && rng() < 0.06 ? accent : fill;
      const opacity = mode === "down" || mode === "corner" ? 1 : 0.35 + 0.65 * t;

      rects.push(
        <rect
          key={`${x}-${y}`}
          x={(x * size + off).toFixed(1)}
          y={(y * size + off).toFixed(1)}
          width={s.toFixed(1)}
          height={s.toFixed(1)}
          fill={color}
          opacity={opacity.toFixed(2)}
        />,
      );
    }
  }

  const align =
    mode === "corner" ? "xMinYMax" : mode === "down" ? "xMidYMax" : mode === "right" ? "xMaxYMid" : "xMinYMid";

  return (
    <svg
      viewBox={`0 0 ${cols * size} ${rows * size}`}
      preserveAspectRatio={`${align} slice`}
      width="100%"
      height="100%"
      aria-hidden="true"
      className={className}
    >
      {rects}
    </svg>
  );
}
