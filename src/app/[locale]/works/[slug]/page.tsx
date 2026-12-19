import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { CasesComingSoon } from "@/components/site/works/sections";

export async function generateMetadata() {
  const t = await getTranslations("WorkDetailPage");
  return { title: t("title") };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== "case-1") return <CasesComingSoon />;
  const pt = (await getLocale()) === "pt";
  const images = [
    ["hustler-scan.png", "Scan"],
    ["hustler-model.png", "CAD"],
    ["hustler-gems-map.jpg", pt ? "Mapa de pedras" : "Stone map"],
    ["hustler-render.jpg", "Render"],
  ];

  return (
    <article className="site-light-scene works-case-dec16">
      <Link href="/works" className="works-case-back">← {pt ? "Voltar para Works" : "Back to Works"}</Link>
      <div className="works-case-heading">
        <span>CASE 01 / GRILLZ GEEKS</span>
        <h1>Hustler</h1>
        <p>{pt ? "16 dentes · superior e inferior · ouro branco 18K" : "16 teeth · upper and lower · 18K white gold"}</p>
      </div>
      <div className="works-case-hero-image">
        <Image src="/brand/site/works/hustler-render.jpg" alt="Render do case Hustler" fill priority sizes="100vw" className="object-contain" />
      </div>
      <div className="works-case-facts">
        <div><strong>554</strong><span>{pt ? "Pedras" : "Stones"}</span></div>
        <div><strong>8,665 ct</strong><span>{pt ? "Diamantes" : "Diamonds"}</span></div>
        <div><strong>57,67 g</strong><span>{pt ? "Ouro branco 18K" : "18K white gold"}</span></div>
      </div>
      <section className="works-case-process">
        <h2>{pt ? "Do scan ao render" : "From scan to render"}</h2>
        <p>{pt ? "Um set completo com formas fancy em cada dente e pavé por toda a peça." : "A complete set with fancy shapes on each tooth and pavé across the piece."}</p>
        <div>
          {images.map(([file, label]) => (
            <figure key={file}>
              <div><Image src={`/brand/site/works/${file}`} alt={label} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-contain" /></div>
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <Link href="/custom-grillz" className="works-case-cta">{pt ? "Começar um projeto" : "Start a project"} ↗</Link>
    </article>
  );
}
