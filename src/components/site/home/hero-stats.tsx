"use client";

import { useEffect, useRef } from "react";

/**
 * Faixa "Grillz Geeks em números" da Home — porte literal de
 * GG_BIG_NUMBERS.render/init do protótipo (site/index.html): contagem
 * simples de 0 até o valor (1400ms, ease quártica de saída), com 140ms de
 * atraso entre as 3 colunas, disparada quando a faixa entra 50% na tela
 * (IntersectionObserver). A régua decorativa (.gg-stat-ruler::after) enche
 * junto, de 0% até --fill, via a variável --p.
 */
const STAGGER_MS = 140;
const DURATION_MS = 1400;

type Stat = { index: string; category: string; value: number; label: string; fill: number };

export function HeroStats({ stats }: { stats: Stat[] }) {
  const containerRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const band = containerRef.current;
    if (!band) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const items = Array.from(band.querySelectorAll<HTMLLIElement>(".gg-stat-continuum"));

    const finish = () => {
      for (const item of items) {
        const number = item.querySelector<HTMLElement>("[data-continuum-count]");
        if (number) number.textContent = number.dataset.continuumCount ?? "0";
        item.style.setProperty("--p", item.style.getPropertyValue("--fill"));
      }
    };

    if (reduce.matches) {
      finish();
      return;
    }

    for (const item of items) {
      const number = item.querySelector<HTMLElement>("[data-continuum-count]");
      if (number) number.textContent = "0";
      item.style.setProperty("--p", "0%");
    }

    const frames: number[] = [];
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    const run = () => {
      items.forEach((item, index) => {
        const number = item.querySelector<HTMLElement>("[data-continuum-count]");
        if (!number) return;
        const target = Number(number.dataset.continuumCount);
        const delay = index * STAGGER_MS;
        timeouts.push(
          setTimeout(() => {
            if (item.isConnected) item.style.setProperty("--p", item.style.getPropertyValue("--fill"));
          }, delay),
        );
        const start = performance.now() + delay;
        const tick = (now: number) => {
          if (!item.isConnected) return;
          const progress = Math.max(0, Math.min(1, (now - start) / DURATION_MS));
          const eased = 1 - (1 - progress) ** 4;
          number.textContent = String(Math.round(target * eased));
          if (progress < 1) frames.push(requestAnimationFrame(tick));
        };
        frames.push(requestAnimationFrame(tick));
      });
    };

    let observer: IntersectionObserver | null = null;
    if (!("IntersectionObserver" in window)) {
      run();
    } else {
      observer = new IntersectionObserver(
        (entries, current) => {
          if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5)) {
            run();
            current.disconnect();
          }
        },
        { threshold: [0.5] },
      );
      observer.observe(band);
    }

    const onMotionChange = () => {
      if (reduce.matches) {
        frames.forEach(cancelAnimationFrame);
        timeouts.forEach(clearTimeout);
        observer?.disconnect();
        finish();
      }
    };
    reduce.addEventListener("change", onMotionChange);

    return () => {
      frames.forEach(cancelAnimationFrame);
      timeouts.forEach(clearTimeout);
      observer?.disconnect();
      reduce.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <ul ref={containerRef} className="gg-stats-continuum" aria-label="Grillz Geeks em números">
      {stats.map((stat) => (
        <li
          className="gg-stat-continuum"
          key={stat.index}
          style={{ "--fill": `${stat.fill}%` } as React.CSSProperties}
          aria-label={`${stat.value} ou mais ${stat.label}`}
        >
          <p className="gg-stat-ref">
            <span>{stat.index}</span>
            <span>{stat.category}</span>
          </p>
          <div className="gg-stat-number" aria-hidden="true">
            <span data-continuum-count={stat.value}>{stat.value}</span>
            <sup>+</sup>
          </div>
          <p className="gg-stat-description">{stat.label}</p>
          <span className="gg-stat-ruler" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}
