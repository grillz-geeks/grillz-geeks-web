"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Observa .fd/.clip (ver site.css) e adiciona .in quando o elemento
 * entra na tela — porte literal do mecanismo de scroll-reveal do
 * protótipo (site/index.html: this.io=new IntersectionObserver(...)).
 * Elementos dentro de [data-reveal-hero] ganham .in direto (sem
 * esperar rolagem), já que no protótipo o hero é excluído do
 * IntersectionObserver e entra sozinho ao abrir a página.
 */
export function SiteReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const heroEls = document.querySelectorAll<HTMLElement>(
      "[data-reveal-hero] .fd:not(.in), [data-reveal-hero] .clip:not(.in), [data-reveal-hero].fd:not(.in)",
    );
    heroEls.forEach((el) => el.classList.add("in"));

    const scrollEls = document.querySelectorAll<HTMLElement>(
      ".fd:not(.in):not([data-reveal-hero] .fd), .clip:not(.in):not([data-reveal-hero] .clip)",
    );

    if (reducedMotion || !("IntersectionObserver" in window)) {
      scrollEls.forEach((el) => el.classList.add("in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );

    scrollEls.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
