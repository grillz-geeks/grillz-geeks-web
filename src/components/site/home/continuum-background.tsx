"use client";

import { useEffect, useRef } from "react";

// Perspective grid from the approved Blueprint Continuum site preview.
export function ContinuumBackground() {
  const svgRef = useRef<SVGSVGElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const strongRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const lines = lineRef.current;
    const strong = strongRef.current;
    if (!svg || !lines || !strong) return;

    let frame = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const draw = () => {
      frame = 0;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const cell = width / (width < 700 ? 6 : 12);
      const centerX = width / 2;
      const centerY = height / 2;
      const hero = svg.closest(".home-hero") as HTMLElement | null;
      const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero?.offsetHeight ?? height)));
      const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      const scale = 0.5 ** (1 - eased);
      const point = (x: number, y: number, s: number): [number, number] => [centerX + (x - centerX) * s, centerY + (y - centerY) * s];
      const fmt = (n: number) => n.toFixed(1);
      let faint = "";
      let bright = "";
      const line = (a: [number, number], b: [number, number], emphasis = false) => {
        const path = `M${fmt(a[0])} ${fmt(a[1])}L${fmt(b[0])} ${fmt(b[1])}`;
        if (emphasis) bright += path;
        else faint += path;
      };
      const xs: number[] = [];
      const ys: number[] = [];
      for (let x = centerX % cell; x <= width + 0.5; x += cell) xs.push(x);
      for (let y = centerY % cell; y <= height + 0.5; y += cell) ys.push(y);
      xs.forEach((x) => line(point(x, 0, scale), point(x, height, scale), Math.round((x - centerX) / cell) === 0));
      ys.forEach((y) => line(point(0, y, scale), point(width, y, scale)));
      xs.forEach((x) => ys.forEach((y) => {
        if (Math.round((x - centerX) / cell) % 2 || Math.round((y - centerY) / cell) % 2) return;
        const [sx, sy] = point(x, y, scale);
        if (sx < 0 || sx > width || sy < 0 || sy > height) return;
        bright += `M${fmt(sx - 5)} ${fmt(sy)}H${fmt(sx + 5)}M${fmt(sx)} ${fmt(sy - 5)}V${fmt(sy + 5)}`;
      }));
      if (scale < 0.999) {
        for (let k = 0; k <= 6; k++) {
          const ring = scale * (1 + k * 0.16);
          const a = point(0, 0, ring);
          const b = point(width, height, ring);
          faint += `M${fmt(a[0])} ${fmt(a[1])}H${fmt(b[0])}V${fmt(b[1])}H${fmt(a[0])}Z`;
        }
        xs.forEach((x) => { line(point(x, 0, scale), point(x, 0, scale * 12)); line(point(x, height, scale), point(x, height, scale * 12)); });
        ys.forEach((y) => { line(point(0, y, scale), point(0, y, scale * 12)); line(point(width, y, scale), point(width, y, scale * 12)); });
        ([[0, 0], [width, 0], [0, height], [width, height]] as [number, number][]).forEach(([x, y]) => line(point(x, y, scale), point(x, y, scale * 12), true));
      }
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      lines.setAttribute("d", faint);
      strong.setAttribute("d", bright);
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    window.addEventListener("resize", request);
    window.addEventListener("scroll", request, { passive: true });
    reduced.addEventListener("change", request);
    return () => {
      window.removeEventListener("resize", request);
      window.removeEventListener("scroll", request);
      reduced.removeEventListener("change", request);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="hero-continuum" aria-hidden="true"><svg ref={svgRef} preserveAspectRatio="none"><path ref={lineRef} /><path ref={strongRef} /></svg></div>;
}
