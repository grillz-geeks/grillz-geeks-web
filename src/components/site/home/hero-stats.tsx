"use client";

import { useEffect, useRef } from "react";

/**
 * Contador "odômetro" da faixa "Grillz Geeks em números" da Home — porte
 * literal de initHomeCounters/paint do protótipo (site/index.html):
 * cada dígito é uma janela (overflow:hidden) com uma fita de 2 dígitos
 * (atual + próximo) que desliza verticalmente. Os dígitos de ordem mais
 * alta (dezenas/centenas) só "viram" no fim do ciclo do dígito de baixo
 * (efeito odômetro real, não um contador ingênuo), com leve desfoque de
 * movimento (--digit-blur) proporcional à velocidade. Dispara quando a
 * faixa entra 35% na tela (IntersectionObserver), ~3.4s por contador com
 * atraso de 150ms entre eles e easing cúbico de saída.
 */
const STAGGER_MS = 150;
const REEL_DURATION_MS = 3400;
const TOTAL_MS = 3700;

type Stat = { value: number; label: string };

type Reel = {
  el: HTMLElement;
  target: number;
  digits: { strip: HTMLElement; first: HTMLElement; next: HTMLElement; power: number }[];
};

function buildReel(el: HTMLElement, target: number): Reel {
  el.replaceChildren();
  const digitsStr = String(target).split("");
  const digits = digitsStr.map((_, i) => {
    const windowEl = document.createElement("span");
    windowEl.className = "count-window";
    const strip = document.createElement("span");
    strip.className = "count-strip";
    const first = document.createElement("span");
    const next = document.createElement("span");
    first.className = "count-digit";
    next.className = "count-digit";
    first.textContent = "0";
    next.textContent = "1";
    strip.append(first, next);
    windowEl.append(strip);
    el.append(windowEl);
    return { strip, first, next, power: 10 ** (digitsStr.length - i - 1) };
  });
  const plus = document.createElement("span");
  plus.className = "count-plus";
  plus.textContent = "+";
  el.append(plus);
  return { el, target, digits };
}

function paint(reel: Reel, value: number, progress: number) {
  for (const { strip, first, next, power } of reel.digits) {
    const scaled = value / power;
    const whole = Math.floor(scaled);
    const digit = whole % 10;
    let fraction = scaled - whole;
    if (power > 1) fraction = Math.max(0, (fraction - 0.84) / 0.16);
    first.textContent = String(digit);
    next.textContent = String((digit + 1) % 10);
    strip.style.transform = `translate3d(0, ${-50 * fraction}%, 0)`;
    const velocity = (3 * (1 - progress) ** 2 * reel.target) / 2.6 / power;
    strip.style.setProperty(
      "--digit-blur",
      `${(Math.min(1.6, velocity * 0.035) * Math.sin(Math.PI * fraction)).toFixed(2)}px`,
    );
  }
}

export function HeroStats({ stats }: { stats: Stat[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const counterEls = Array.from(container.querySelectorAll<HTMLElement>(".counter-value"));
    const reels = counterEls.map((el, i) => buildReel(el, stats[i].value));
    let frame = 0;
    let observer: IntersectionObserver | null = null;

    const finish = () => {
      for (const reel of reels) {
        paint(reel, reel.target, 1);
        reel.el.classList.remove("is-counting");
      }
    };

    const start = () => {
      cancelAnimationFrame(frame);
      let startTime: number | null = null;
      for (const reel of reels) {
        paint(reel, 0, 0);
        reel.el.classList.add("is-counting");
      }
      const tick = (time: number) => {
        if (reduce.matches) {
          finish();
          return;
        }
        if (startTime === null) startTime = time;
        const elapsed = time - startTime;
        for (const [i, reel] of reels.entries()) {
          const progress = Math.max(0, Math.min(1, (elapsed - i * STAGGER_MS) / REEL_DURATION_MS));
          const eased = 1 - (1 - progress) ** 3;
          paint(reel, reel.target * eased, progress);
          if (progress === 1) reel.el.classList.remove("is-counting");
        }
        if (elapsed < TOTAL_MS) frame = requestAnimationFrame(tick);
        else finish();
      };
      frame = requestAnimationFrame(tick);
    };

    if (reduce.matches) {
      finish();
    } else if (!("IntersectionObserver" in window)) {
      start();
    } else {
      let inView = false;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.35 && !inView) {
              inView = true;
              start();
            } else if (entry.intersectionRatio < 0.05) {
              inView = false;
            }
          }
        },
        { threshold: [0, 0.05, 0.35] },
      );
      observer.observe(container);
    }

    const onMotionChange = () => {
      if (reduce.matches) {
        cancelAnimationFrame(frame);
        observer?.disconnect();
        finish();
      }
    };
    reduce.addEventListener("change", onMotionChange);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      reduce.removeEventListener("change", onMotionChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stats é fixo (vem de STATS const), só precisa rodar 1x
  }, []);

  return (
    <div ref={containerRef} className="hero-stats" aria-label="Grillz Geeks em números">
      {stats.map((stat) => (
        <div className="hero-stat" key={stat.label}>
          <div className="counter-value" aria-hidden="true">
            {stat.value}+
          </div>
          <span className="sr">{stat.value} ou mais</span>
          <p>{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
