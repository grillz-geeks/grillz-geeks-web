"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";

const CASES = [
  { title: "Hustler", titlePt: "Hustler", image: "/brand/site/works/hustler-render.jpg", slug: "case-1" },
  { title: "Material & finish", titlePt: "Material e acabamento" },
  { title: "From CAD to result", titlePt: "Do CAD ao resultado" },
  { title: "Lines & volume", titlePt: "Linhas e volumes" },
  { title: "Detail & precision", titlePt: "Detalhe e precisão" },
  { title: "Design & identity", titlePt: "Design e identidade" },
] as const;

export function CasesGallery() {
  const locale = useLocale();
  const [active, setActive] = useState(0);
  const count = CASES.length;
  const visible = Array.from({ length: count }, (_, position) => (active + position - 2 + count) % count);

  return (
    <section className="works-gallery-dec16" aria-label={locale === "pt" ? "Galeria de cases" : "Case gallery"}>
      <div className="works-gallery-track">
        {visible.map((index) => {
          const item = CASES[index];
          return (
          <article className={`works-gallery-card ${index === active ? "is-active" : ""}`} key={index}>
            <span className="works-gallery-tag">CASE {index + 1}</span>
            <div className="works-gallery-image">
              {"image" in item ? (
                <Image src={item.image} alt="Render do case Hustler" fill sizes="380px" className="object-cover" />
              ) : (
                <span>RENDER 01<br /><small>PLACEHOLDER</small></span>
              )}
            </div>
            <div className="works-gallery-card-copy">
              <h2>{locale === "pt" ? item.titlePt : item.title}</h2>
              <p>{locale === "pt" ? "Categoria · resumo do projeto" : "Category · project summary"}</p>
              {"slug" in item && index === active && (
                <Link href={`/works/${item.slug}`} className="works-gallery-link">
                  {locale === "pt" ? "Ver case" : "View case"}<span aria-hidden="true">↗</span>
                </Link>
              )}
            </div>
          </article>
          );
        })}
      </div>
      <div className="works-gallery-controls">
        <button type="button" aria-label={locale === "pt" ? "Case anterior" : "Previous case"} onClick={() => setActive((active + count - 1) % count)}>↙</button>
        <span>{String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
        <button type="button" aria-label={locale === "pt" ? "Próximo case" : "Next case"} onClick={() => setActive((active + 1) % count)}>↗</button>
      </div>
    </section>
  );
}
