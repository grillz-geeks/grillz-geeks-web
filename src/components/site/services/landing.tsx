"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";

type Audience = "b2b" | "b2c";

const copy = {
  en: {
    b2b: {
      eyebrow: "For your company / Industry", title: ["CAD design", "for your", "clients."],
      intro: "Production-ready grillz designs for brands, jewelers and makers — one project or a full batch.",
      action: "Design your clients’ grillz", secondary: "Talk to sales", stats: [["100+", "Client brands"], ["20", "Countries"], ["500+", "Custom styles"]],
      deliverTitle: "What you deliver.", deliverIntro: "Every project ships with the files your bench and your client need. Scope is confirmed before work starts.",
      deliver: [["CAD", "Production-ready 3D model, sized to the client’s mould."], ["Renders", "Client-facing renders to approve before production."], ["Final files", "Stone map and specs for setting and casting."]],
      stepsTitle: "How it works.", stepsIntro: "From brief to final file, with one review loop built in.",
      steps: [["Brief", "Send the client, the idea or import an existing order."], ["Sketch & render", "We model the piece and send renders for approval."], ["Review", "Comment on the render; adjustments are part of the scope."], ["Final files", "Production files, stone map and specs for your bench."], ["After-sales", "Reopen a project from your account when you need a variation."]],
      workTitle: "Work for brands.", workIntro: "Approved projects only. Brands appear with permission.",
      extraTitle: "The more you design.", extraIntro: "Discounts apply to the whole batch, counted by teeth and gaps. Final terms are confirmed in the quote.",
      faq: [["How do I send a batch?", "Use the batch editor to describe each project or import an existing order."], ["Who owns the files?", "The final files are delivered for the approved scope. Usage terms are confirmed in the quote."], ["How long does a project take?", "The estimate is confirmed with the quote before work starts."], ["Do you produce the physical piece?", "No. Physical production is contracted separately with your maker."]],
      close: "Let’s design your clients’ grillz.", closeIntro: "Start a batch in the editor, or talk to the GG team first.",
    },
    b2c: {
      eyebrow: "For you / Artisan", title: ["Your grillz", "starts", "with you."],
      intro: "Choose your teeth, metal and style, see it in 3D and get a design made for your mouth.",
      action: "Design your grillz", secondary: "How it works", stats: [["16", "Teeth to design"], ["10", "Metals"], ["11", "Styles"]],
      deliverTitle: "What you get.", deliverIntro: "A digital design, made to your mould, that any maker can produce.",
      deliver: [["CAD", "Your 3D design, modelled to fit your mould."], ["Renders", "See your piece before anyone casts it."], ["Final files", "Files and specs to take to your maker."]],
      stepsTitle: "Five steps to yours.", stepsIntro: "You can change any choice before sending your request.",
      steps: [["Pick your teeth", "Tap the teeth you want, or choose all, upper or lower."], ["Base & metal", "Choose a base, gold, silver or another metal."], ["Style & stones", "Pick a style or describe a custom design."], ["Review", "Check every choice and the estimated price."], ["Your files", "We model, render and deliver the files for your maker."]],
      workTitle: "Made for people.", workIntro: "Personal projects, shared with permission.",
      extraTitle: "Start from a style.", extraIntro: "Explore styles in the configurator and change your choices before sending.",
      faq: [["Do I need a mould?", "Yes. The design is made to fit your mould."], ["Can I design something unique?", "Yes. Describe your idea and send references."], ["Is the price final?", "The configurator shows an estimate. Custom requests go to review first."], ["Do you make the physical grillz?", "No. You receive design files for a maker of your choice."]],
      close: "Your grillz starts with you.", closeIntro: "Open the configurator. It takes a few minutes to build your brief.",
    },
  },
  pt: {
    b2b: {
      eyebrow: "Para sua empresa / Indústria", title: ["Design CAD", "para seus", "clientes."],
      intro: "Designs de grillz prontos para produção para marcas, joalheiros e fabricantes — um projeto ou um lote completo.",
      action: "Desenhe os grillz dos seus clientes", secondary: "Falar com vendas", stats: [["100+", "Marcas clientes"], ["20", "Países"], ["500+", "Estilos personalizados"]],
      deliverTitle: "O que você entrega.", deliverIntro: "Cada projeto inclui os arquivos de que sua bancada e seu cliente precisam. O escopo é confirmado antes do início.",
      deliver: [["CAD", "Modelo 3D pronto para produção, ajustado à moldagem do cliente."], ["Renders", "Imagens para aprovação do cliente antes da produção."], ["Arquivos finais", "Mapa de pedras e especificações para cravação e fundição."]],
      stepsTitle: "Como funciona.", stepsIntro: "Do briefing ao arquivo final, com uma rodada de revisão.",
      steps: [["Briefing", "Envie o cliente, a ideia ou importe um pedido existente."], ["Sketch e render", "Modelamos a peça e enviamos renders para aprovação."], ["Revisão", "Comente no render; ajustes fazem parte do escopo."], ["Arquivos finais", "Arquivos de produção, mapa de pedras e especificações."], ["Pós-venda", "Reabra o projeto pela sua conta quando precisar de uma variação."]],
      workTitle: "Trabalhos para marcas.", workIntro: "Apenas projetos autorizados. Marcas aparecem com permissão.",
      extraTitle: "Quanto mais você cria.", extraIntro: "Descontos valem para o lote completo, contando dentes e espaços. As condições finais vêm no orçamento.",
      faq: [["Como envio um lote?", "Use o editor de lotes para descrever cada projeto ou importar um pedido existente."], ["Quem fica com os arquivos?", "Os arquivos finais são entregues para o escopo aprovado. O uso é definido no orçamento."], ["Quanto tempo leva?", "O prazo é confirmado no orçamento, antes do início."], ["Vocês produzem a peça física?", "Não. A produção física é contratada separadamente com seu fabricante."]],
      close: "Vamos desenhar os grillz dos seus clientes.", closeIntro: "Comece um lote no editor ou fale primeiro com a equipe GG.",
    },
    b2c: {
      eyebrow: "Para você / Artesão", title: ["Seu grillz", "começa", "com você."],
      intro: "Escolha dentes, metal e estilo, visualize em 3D e receba um design feito para sua boca.",
      action: "Desenhe seu grillz", secondary: "Como funciona", stats: [["16", "Dentes para desenhar"], ["10", "Metais"], ["11", "Estilos"]],
      deliverTitle: "O que você recebe.", deliverIntro: "Um design digital feito para sua moldagem, pronto para ser produzido pelo fabricante que você escolher.",
      deliver: [["CAD", "Modelo 3D ajustado à sua moldagem."], ["Renders", "Veja sua peça antes da fundição."], ["Arquivos finais", "Arquivos e especificações para levar ao fabricante."]],
      stepsTitle: "Cinco passos até o seu.", stepsIntro: "Você pode mudar qualquer escolha antes de enviar a solicitação.",
      steps: [["Escolha os dentes", "Toque nos dentes desejados ou selecione a arcada toda."], ["Base e metal", "Escolha base, ouro, prata ou outro metal."], ["Estilo e pedras", "Escolha um estilo ou descreva um design personalizado."], ["Revisão", "Confira as escolhas e o preço estimado."], ["Seus arquivos", "Modelamos, renderizamos e entregamos os arquivos."]],
      workTitle: "Feito para pessoas.", workIntro: "Projetos pessoais compartilhados com permissão.",
      extraTitle: "Comece por um estilo.", extraIntro: "Explore os estilos no configurador e mude suas escolhas antes de enviar.",
      faq: [["Preciso de uma moldagem?", "Sim. O design é feito para encaixar na sua moldagem."], ["Posso criar algo único?", "Sim. Descreva sua ideia e envie referências."], ["O preço é final?", "O configurador mostra uma estimativa. Pedidos personalizados passam por revisão."], ["Vocês produzem o grillz físico?", "Não. Você recebe os arquivos de design para o fabricante de sua escolha."]],
      close: "Seu grillz começa com você.", closeIntro: "Abra o configurador. Leva poucos minutos para montar seu briefing.",
    },
  },
} as const;

const images = ["/brand/site/works/hustler-model.png", "/brand/site/works/hustler-render.jpg", "/brand/site/works/hustler-gems-map.jpg"];

export function ServicesLanding({ audience }: { audience: Audience }) {
  const locale = useLocale() === "pt" ? "pt" : "en";
  const d = copy[locale][audience];
  const primary = audience === "b2b" ? "/design-your-clients-grillz" : "/design-your-grillz";
  const secondary = audience === "b2b" ? "/contact" : "#how";
  return <div className="services-dec16">
    <nav className="services-audience" aria-label={locale === "pt" ? "Público" : "Audience"}>
      <Link href="/services/b2b" aria-current={audience === "b2b" ? "page" : undefined}>{locale === "pt" ? "Para sua empresa" : "For your company"}</Link>
      <Link href="/services/b2c" aria-current={audience === "b2c" ? "page" : undefined}>{locale === "pt" ? "Para você" : "For you"}</Link>
    </nav>
    <section className="services-hero"><div><p className="services-kicker">[ {d.eyebrow} ]</p><h1>{d.title.map(line => <span key={line}>{line}</span>)}</h1><p className="services-intro">{d.intro}</p><div className="services-actions"><Link className="services-button" href={primary}>{d.action} ↗</Link><Link className="services-ghost" href={secondary}>{d.secondary}</Link></div><div className="services-stats">{d.stats.map(([number, label]) => <div key={label}><strong>{number}</strong><small>{label}</small></div>)}</div></div><Link className="services-hero-image" href="/works/case-1"><Image src={images[1]} alt="Hustler grillz" fill sizes="(max-width: 800px) 100vw, 55vw" /><span>CASE · HUSTLER</span><b>Hustler · Fancy shapes ↗</b></Link></section>
    <section className="services-section"><div className="services-heading"><div><p className="services-kicker">[ 01 — {locale === "pt" ? "Entregáveis" : "Deliverables"} ]</p><h2>{d.deliverTitle}</h2></div><p>{d.deliverIntro}</p></div><div className="services-deliver">{d.deliver.map(([title, description], i) => <article key={title}><div className="services-deliver-image"><Image src={images[i]} alt={title} fill sizes="(max-width: 800px) 100vw, 33vw" /></div><h3><small>0{i+1}</small>{title}</h3><p>{description}</p></article>)}</div><p className="services-note">{locale === "pt" ? "A GG presta o serviço digital. A produção física é contratada separadamente." : "GG provides the digital service. Physical production is contracted separately."}</p></section>
    <section id="how" className="services-section"><div className="services-heading"><div><p className="services-kicker">[ 02 — {locale === "pt" ? "Processo" : "Process"} ]</p><h2>{d.stepsTitle}</h2></div><p>{d.stepsIntro}</p></div><div className="services-steps"><div className="services-step-image"><Image src={images[0]} alt="CAD model" fill sizes="(max-width: 800px) 100vw, 40vw" /></div><div>{d.steps.map(([title, description], i) => <article key={title}><small>0{i+1}</small><div><h3>{title}</h3><p>{description}</p></div></article>)}</div></div></section>
    <section className="services-section"><div className="services-heading"><div><p className="services-kicker">[ 03 — Works ]</p><h2>{d.workTitle}</h2></div><p>{d.workIntro}</p></div><Link className="services-work" href="/works/case-1"><Image src={images[1]} alt="Hustler grillz" fill sizes="(max-width: 800px) 100vw, 50vw" /><span>Hustler · {locale === "pt" ? "Ver case" : "View case"} ↗</span></Link><Link className="services-text-link" href="/works">{locale === "pt" ? "Todos os trabalhos" : "All works"} ↗</Link></section>
    <section className="services-section"><div className="services-heading"><div><p className="services-kicker">[ 04 — {audience === "b2b" ? "Volume" : locale === "pt" ? "Estilos" : "Styles"} ]</p><h2>{d.extraTitle}</h2></div><p>{d.extraIntro}</p></div>{audience === "b2b" ? <div className="services-tiers">{[["1–9", "Base"], ["10–49", "−10%"], ["50–99", "−15%"], ["100+", "−20%"]].map(([count, discount]) => <div key={count}><strong>{count}</strong><span>{locale === "pt" ? "dentes ou espaços" : "teeth or gaps"}</span><b>{discount}</b></div>)}</div> : <div className="services-styles">{["Polished / Solid", "Pineapple", "Heart open face", "Open face", "Laser diamond", "Diamond cut", "Nugget", "Honeycomb", "Enamel", "Special engraving", "Initial / Letter", "Custom"].map(style => <Link href={primary} key={style}><span>✦</span>{style}</Link>)}</div>}</section>
    <section className="services-section services-faq"><div><p className="services-kicker">[ 05 — FAQ ]</p><h2>{locale === "pt" ? "Antes de começar." : "Before you start."}</h2></div><div>{d.faq.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></section>
    <section className="services-close"><p className="services-kicker">[ 06 — {locale === "pt" ? "Comece" : "Start"} ]</p><h2>{d.close}</h2><div><p>{d.closeIntro}</p><div className="services-actions"><Link className="services-button" href={primary}>{d.action} ↗</Link><Link className="services-ghost" href={secondary}>{d.secondary}</Link></div></div></section>
  </div>;
}
