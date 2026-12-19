"use client";

/**
 * "New order" — porte literal do fluxo final de `renderNewProject`/`NP`
 * do artefato Área do cliente aprovado (telas start/describe/design/
 * batch/confirm/sent — ver classes "np-" e "wz-" em client-theme.css).
 * Substitui o formulário único (Describe/Upload/Selector) que existia
 * antes — o artefato aprovado trocou por este fluxo em lote.
 *
 * Simplificações conscientes vs. o artefato: os cards iniciais usam um
 * ícone em vez das ilustrações 3D finais (`sprites/card_*.webp`, que não
 * temos — conteúdo final de imagem, não inventamos); upload de arquivo
 * (referências/importação) é só visual ("coming soon", mesmo padrão já
 * usado no resto da plataforma) — incrementa um contador em vez de
 * guardar o arquivo de verdade. O passo "References" do wizard "Design
 * it" não repete os chips de Metal/Stones (já escolhidos no passo
 * "Teeth & finish" via ToothSelector) — só Mood + galeria de referências,
 * que são os campos que o artefato realmente acrescenta nesse passo.
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useReducer, useState } from "react";
import {
  CaretLeft,
  Check,
  FileImage,
  ListBullets,
  PencilSimple,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react/dist/ssr";
import { ToothSelector } from "./tooth-selector";
import { MeasurementPicker } from "./measurement-picker";
import { MouthSvg, type ArchMetal } from "@/lib/ggx/mouth";
import { estimate, money as moneyDesign } from "@/lib/ggx/design-estimate";
import { INITIAL_SELECTOR_STATE, selectorReducer } from "@/lib/ggx/tooth-selector-state";
import {
  INITIAL_NEW_ORDER_STATE,
  money,
  newOrderReducer,
  totalTeeth,
  volumeDiscount,
  type BatchProject,
} from "@/lib/ggx/new-order-state";
import { submitBudgetRequest, type BusinessIdentity } from "@/lib/orders/actions";

const MOODS = ["Minimalist", "Iced out", "Classic", "Bold"];

export function archMetalFrom(metal: string): ArchMetal {
  const m = metal.toLowerCase();
  if (/rose/.test(m)) return "rose";
  if (/silver|white|black/.test(m)) return "silver";
  return "gold";
}

/**
 * `backHref`/`backLabel`/`doneHref`/`doneLabel` existem pra reaproveitar esse
 * mesmo fluxo na página pública `/custom-grillz` (sem login), onde não faz
 * sentido linkar de volta pra "/app/projects" — ver `custom-grillz-view.tsx`.
 *
 * `identity` também só é usado nesse contexto público: é quem preencheu
 * "Let's get to know your business" (sem login). Quando vem preenchido,
 * o envio final grava o pedido com `source: "site"` usando esses dados;
 * sem `identity` (Área do cliente, já logada), grava com `source: "platform"`
 * usando a conta logada.
 */
export function NewOrderFlow({
  backHref = "/app/projects",
  backLabel = "Back",
  doneHref = "/app/projects",
  doneLabel = "Back to my projects",
  identity,
}: {
  backHref?: string;
  backLabel?: string;
  doneHref?: string;
  doneLabel?: string;
  identity?: BusinessIdentity;
} = {}) {
  const [state, dispatch] = useReducer(newOrderReducer, INITIAL_NEW_ORDER_STATE);

  if (state.screen === "start") return <StartScreen state={state} dispatch={dispatch} backHref={backHref} backLabel={backLabel} />;
  if (state.screen === "describe") return <DescribeScreen state={state} dispatch={dispatch} />;
  if (state.screen === "design") return <DesignScreen state={state} dispatch={dispatch} />;
  if (state.screen === "batch") return <BatchScreen state={state} dispatch={dispatch} />;
  if (state.screen === "confirm") return <ConfirmScreen state={state} dispatch={dispatch} identity={identity} />;
  return <SentScreen state={state} dispatch={dispatch} doneHref={doneHref} doneLabel={doneLabel} />;
}

function BackButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="np-back" onClick={onClick}>
      <CaretLeft className="icon" />
      {children}
    </button>
  );
}

function BatchBar({ state, dispatch }: { state: ReturnType<typeof newOrderReducer>; dispatch: React.Dispatch<Parameters<typeof newOrderReducer>[1]> }) {
  const toReview = state.batch.filter((p) => p.status === "to-review").length;
  let est = 0;
  let underQuote = 0;
  state.batch.forEach((p) => {
    if (p.est && p.status === "reviewed") est += p.est.lo;
    else underQuote++;
  });
  const discount = volumeDiscount(state);
  return (
    <div className="np-bar">
      <div>
        <b>
          Batch GG-{String(state.batchNumber).padStart(4, "0")}
          <span className="badge2">Digital design</span>
        </b>
        <small>
          {state.batch.length} project{state.batch.length === 1 ? "" : "s"} · {totalTeeth(state)} teeth · {toReview} to review
        </small>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
        <div className="tot">
          <span>{est ? `~${money(est * (1 - discount))}` : "Under quote"}</span>
          <small>
            {est ? "estimate · " : ""}
            {underQuote} under quote
            {discount ? " · 10% volume discount" : ""}
          </small>
        </div>
        <button type="button" className="np-link" onClick={() => { /* simulado, não salva nada de verdade */ }}>
          Save build
        </button>
        <button
          type="button"
          className="np-cta"
          disabled={state.batch.length === 0}
          onClick={() => {
            if (toReview) {
              dispatch({ type: "set-tab", tab: "to-review" });
              return;
            }
            dispatch({ type: "go", screen: "confirm" });
          }}
        >
          Request a Quote<i>↗</i>
        </button>
      </div>
    </div>
  );
}

function StartScreen({
  state,
  dispatch,
  backHref,
  backLabel,
}: {
  state: ReturnType<typeof newOrderReducer>;
  dispatch: React.Dispatch<Parameters<typeof newOrderReducer>[1]>;
  backHref: string;
  backLabel: string;
}) {
  return (
    <>
      <div>
        <Link href={backHref} className="np-back">
          <CaretLeft className="icon" />
          {backLabel}
        </Link>
      </div>
      <div>
        <h1 className="np-h">
          How do you want
          <br />
          to start?
        </h1>
        <p className="np-sub">Pick the way that fits what you have now — specs, an idea or a file.</p>
      </div>
      <div className="np-cards">
        <button type="button" className="np-card" onClick={() => dispatch({ type: "start", mode: "design" })}>
          <div className="art">
            <Image src="/sprites/card_design.webp" alt="" width={280} height={160} className="art-img" />
          </div>
          <div className="row">
            <h3>Design it.</h3>
            <span className="np-pill">Best for defined specs</span>
          </div>
          <p>Configure teeth, base, metal and style step by step.</p>
        </button>
        <button type="button" className="np-card" onClick={() => dispatch({ type: "start", mode: "describe" })}>
          <div className="art">
            <Image src="/sprites/card_describe.webp" alt="" width={280} height={160} className="art-img" />
          </div>
          <div className="row">
            <h3>Describe it.</h3>
            <span className="np-pill">Best for 1–3 projects</span>
          </div>
          <p>Start from scratch: write your specs and attach references. The GG team turns them into a project.</p>
        </button>
        <button type="button" className="np-card" onClick={() => dispatch({ type: "start", mode: "import" })}>
          <div className="art">
            <Image src="/sprites/card_upload.webp" alt="" width={280} height={160} className="art-img" />
          </div>
          <div className="row">
            <h3>Import it.</h3>
            <span className="np-pill">Best for batches</span>
          </div>
          <p>Upload one or more files. Every project we find becomes an editable card for you to review.</p>
          <p style={{ fontSize: 12, marginTop: 6 }}>PDF · JPG · PNG · CSV · XLSX</p>
        </button>
      </div>
      {state.batch.length > 0 && <BatchBar state={state} dispatch={dispatch} />}
    </>
  );
}

function DescribeScreen({ state, dispatch }: { state: ReturnType<typeof newOrderReducer>; dispatch: React.Dispatch<Parameters<typeof newOrderReducer>[1]> }) {
  const step = state.describeStep;
  const chips = ["teeth", "Metal & karat", "Quantity", "Deadline", "Stones"];

  function addChip(label: string) {
    const current = state.draft.spec;
    const sep = current && !/\n$/.test(current) ? "\n" : "";
    dispatch({ type: "set-spec", spec: `${current}${sep}${label}: ` });
  }

  return (
    <>
      <div>
        <BackButton onClick={() => dispatch({ type: "go", screen: "start" })}>Back</BackButton>
      </div>
      <div className="np-stepper">
        <span className={`dot${step === 2 ? " on" : ""}`}>
          <ListBullets className="icon" />
        </span>
        {step === 2 && (
          <span className="lbl">
            <small>Step 1/2</small>
            <b>Specifications</b>
          </span>
        )}
        <span className="sep" />
        <span className={`dot${step === 3 ? " on" : ""}`}>
          <FileImage className="icon" />
        </span>
        {step === 3 && (
          <span className="lbl">
            <small>Step 2/2</small>
            <b>References</b>
          </span>
        )}
      </div>

      {step === 2 && (
        <>
          <div>
            <h1 className="np-h">Tell us the specifications.</h1>
            <p className="np-sub">Quantity, teeth, metal, style, deadline. Use the shortcuts to add a line.</p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {chips.map((c) => (
              <button key={c} type="button" className="np-chip" onClick={() => addChip(c)}>
                + {c}
              </button>
            ))}
          </div>
          <div className="np-field">
            <label htmlFor="np-spec">Specifications</label>
            <textarea
              id="np-spec"
              rows={5}
              maxLength={2000}
              placeholder="Quantity, teeth, metal, style, deadline…"
              value={state.draft.spec}
              onChange={(e) => dispatch({ type: "set-spec", spec: e.target.value })}
            />
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <div>
            <h1 className="np-h">Add references.</h1>
            <p className="np-sub">Images, PDFs or documents that help describe your idea. Optional, but it speeds up the quote.</p>
          </div>
          <div className="np-drop">
            <span className="ic">
              <UploadSimple className="icon" />
            </span>
            <b style={{ color: "var(--navy)" }}>Drop your references here</b>
            <label className="np-link" style={{ cursor: "pointer" }}>
              Choose files
              <input type="file" multiple hidden onChange={() => dispatch({ type: "add-describe-ref" })} />
            </label>
            {state.draft.refs > 0 && (
              <span className="text-sm muted">
                {state.draft.refs} file{state.draft.refs === 1 ? "" : "s"} attached
              </span>
            )}
          </div>
        </>
      )}

      <div className="np-actions">
        {step === 3 && (
          <button type="button" className="np-link" onClick={() => dispatch({ type: "describe-back" })}>
            Back
          </button>
        )}
        <button type="button" className="np-cta" disabled={step === 2 && !state.draft.spec.trim()} onClick={() => dispatch({ type: "describe-next" })}>
          {step === 3 ? "Add to batch" : "Next"}
          <i>↗</i>
        </button>
      </div>
    </>
  );
}

function DesignScreen({ state, dispatch }: { state: ReturnType<typeof newOrderReducer>; dispatch: React.Dispatch<Parameters<typeof newOrderReducer>[1]> }) {
  const [selector, selDispatch] = useReducer(selectorReducer, INITIAL_SELECTOR_STATE);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState("");
  const [mood, setMood] = useState("");
  const [refs, setRefs] = useState(0);
  const [profileId, setProfileId] = useState<string | null>(null);

  const teeth = selector.top.length + selector.bot.length;
  const est = estimate(selector);
  const steps = ["Teeth & finish", "References", "Review"];

  function next() {
    if (step === 1 && teeth < 1) {
      setError("Select at least one tooth.");
      return;
    }
    setError("");
    setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s));
  }

  function addToBatch() {
    const project: Omit<BatchProject, "id" | "status"> = {
      name: `Design ${state.batch.length + 1}`,
      teeth,
      spec: "",
      metal: selector.metal,
      finish: selector.finish,
      stones: selector.stones === "None" ? "No stones" : selector.stones,
      refs,
      src: "design",
      est,
      art: { top: selector.top, bot: selector.bot, metal: selector.metal, stones: selector.stones !== "None" },
    };
    dispatch({ type: "add-project", project });
  }

  return (
    <>
      <div className="wz-head">
        <div>
          <h1 className="np-h">Design it.</h1>
          <p className="np-sub">Configure teeth, metal and style step by step.</p>
        </div>
        <div className="wz-steps">
          {steps.map((label, i) => {
            const n = i + 1;
            const cls = step === n ? "on" : step > n ? "done" : "";
            return (
              <span className={`wz-pill ${cls}`} key={label}>
                <i>{step > n ? <Check /> : n}</i>
                {label}
              </span>
            );
          })}
        </div>
      </div>

      <div style={{ display: step === 1 ? "block" : "none" }}>
        <ToothSelector state={selector} dispatch={selDispatch} />
      </div>

      {step === 2 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div className="card">
            <div className="card-header">
              <p className="card-title">Style &amp; references</p>
              <p className="card-description">Pick the mood and add references. We use this as the visual briefing.</p>
            </div>
            <div className="fld" style={{ marginTop: 12 }}>
              <label>Mood</label>
              <div className="chipsel">
                {MOODS.map((m) => (
                  <button key={m} type="button" className={mood === m ? "on" : ""} onClick={() => setMood(m)}>
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="fld" style={{ marginTop: 12 }}>
              <label>Reference images</label>
              <div className="mood">
                {Array.from({ length: refs }).map((_, i) => (
                  <div key={i} style={{ background: "linear-gradient(135deg,#eceffb,#dfe5f7)" }}>
                    Reference {i + 1}
                  </div>
                ))}
                <button type="button" className="btn btn-outline" style={{ aspectRatio: "1.15", height: "auto", borderStyle: "dashed" }} onClick={() => refs < 5 && setRefs(refs + 1)}>
                  + Add reference
                </button>
              </div>
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="design-notes">
              Notes (optional)
            </label>
            <textarea
              id="design-notes"
              className="textarea"
              rows={3}
              maxLength={2000}
              placeholder="Anything else we should know…"
            />
          </div>

          <MeasurementPicker selectedId={profileId} onSelect={setProfileId} />
        </div>
      )}

      {step === 3 && (
        <div className="card">
          <div className="card-header">
            <p className="card-title">Review your brief</p>
            <p className="card-description">This is the sheet our designer will follow.</p>
          </div>
          <dl className="rv-grid">
            <div>
              <dt>Teeth</dt>
              <dd>{teeth || "—"}</dd>
            </div>
            <div>
              <dt>Finish</dt>
              <dd>
                {selector.metal} · {selector.finish} · stones: {selector.stones}
              </dd>
            </div>
            <div>
              <dt>Mood</dt>
              <dd>{mood || "—"}</dd>
            </div>
            <div>
              <dt>Estimated price</dt>
              <dd>
                {est.custom
                  ? "No price preview · custom artwork is quoted by our head designer"
                  : est.f + est.d
                    ? `${est.lo === est.hi ? moneyDesign(est.lo) : `${moneyDesign(est.lo)} – ${moneyDesign(est.hi)}`} · confirmed by our head designer`
                    : "—"}
              </dd>
            </div>
            <div>
              <dt>References</dt>
              <dd>
                {refs} image{refs === 1 ? "" : "s"}
              </dd>
            </div>
          </dl>
        </div>
      )}

      <div className={`wz-nav${step === 1 ? " wz-nav-step1" : ""}`}>
        <div className="wz-nav-group">
          {step > 1 ? (
            <button type="button" className="btn btn-outline" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}>
              Back
            </button>
          ) : (
            <button type="button" className="btn btn-outline" onClick={() => dispatch({ type: "go", screen: "start" })}>
              Cancel
            </button>
          )}
          {step < 3 && (
            <button type="button" className="btn btn-default" onClick={next}>
              Next
            </button>
          )}
          {error && <span className="wz-err">{error}</span>}
        </div>
      </div>
      {step === 3 && (
        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" className="btn btn-default" onClick={addToBatch}>
            Add to batch
          </button>
          <button type="button" className="btn btn-outline" onClick={() => dispatch({ type: "go", screen: "start" })}>
            Cancel
          </button>
        </div>
      )}
    </>
  );
}

function BatchProjectCard({
  project,
  index,
  batchNumber,
  dispatch,
}: {
  project: BatchProject;
  index: number;
  batchNumber: number;
  dispatch: React.Dispatch<Parameters<typeof newOrderReducer>[1]>;
}) {
  const meta = `${project.teeth || 0} teeth • ${project.metal || "—"} • ${project.finish || "—"} • ${project.stones || "No stones"}`;
  return (
    <div className="np-proj">
      <div className="im">
        <div className="tags">
          <span className="np-tag gold">{project.status === "reviewed" ? "Reviewed" : "To review"}</span>
          {!project.teeth && <span className="np-tag">Teeth to be defined</span>}
        </div>
        {project.art ? (
          <div className="np-mouth">
            <MouthSvg
              config={{
                top: project.art.top.length ? { n: 0, idx: project.art.top, m: archMetalFrom(project.art.metal), s: project.art.stones } : undefined,
                bottom: project.art.bot.length ? { n: 0, idx: project.art.bot, m: archMetalFrom(project.art.metal), s: project.art.stones } : undefined,
              }}
            />
          </div>
        ) : (
          <FileImage className="icon muted" style={{ fontSize: 48 }} />
        )}
      </div>
      <div className="bd">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div className="code">{`GG-${String(batchNumber).padStart(4, "0")}-${String(index + 1).padStart(2, "0")}`}</div>
            <h4>
              <span>{project.name}</span>
              <button
                type="button"
                className="np-link"
                aria-label="Rename"
                style={{ textDecoration: "none" }}
                onClick={() => {
                  const name = window.prompt("Project name", project.name);
                  if (name && name.trim()) dispatch({ type: "rename-project", index, name: name.trim() });
                }}
              >
                <PencilSimple />
              </button>
            </h4>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" aria-label="Remove project" onClick={() => dispatch({ type: "remove-project", index })}>
            <Trash />
          </button>
        </div>
        <p className="meta">
          {meta} • via {project.src}
        </p>
        {project.spec && <p className="meta" style={{ color: "var(--navy)" }}>{project.spec.length > 140 ? `${project.spec.slice(0, 140)}…` : project.spec}</p>}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <label className="np-addbtn" style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
            + Reference{project.refs ? ` (${project.refs})` : ""}
            <input type="file" multiple hidden onChange={() => dispatch({ type: "add-reference", index })} />
          </label>
          <button
            type="button"
            className="np-addbtn"
            onClick={() => {
              const note = window.prompt("Note for the GG team", project.note || "");
              if (note !== null) dispatch({ type: "add-note", index, note: note.trim() });
            }}
          >
            + Note{project.note ? " ✓" : ""}
          </button>
        </div>
        <div style={{ marginTop: "auto" }}>
          {project.status === "reviewed" ? (
            <button type="button" className="np-outline" onClick={() => dispatch({ type: "mark-reviewed", index, reviewed: false })}>
              Reviewed ✓ · Reopen
            </button>
          ) : (
            <button type="button" className="np-outline" onClick={() => dispatch({ type: "mark-reviewed", index, reviewed: true })}>
              Mark as reviewed
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function BatchScreen({ state, dispatch }: { state: ReturnType<typeof newOrderReducer>; dispatch: React.Dispatch<Parameters<typeof newOrderReducer>[1]> }) {
  const tabs: { key: typeof state.tab; label: string; count: number }[] = [
    { key: "all", label: "All", count: state.batch.length },
    { key: "to-review", label: "To review", count: state.batch.filter((p) => p.status === "to-review").length },
    { key: "reviewed", label: "Reviewed", count: state.batch.filter((p) => p.status === "reviewed").length },
  ];
  const list = state.batch
    .map((p, i) => ({ p, i }))
    .filter((x) => state.tab === "all" || x.p.status === state.tab);
  const isImport = state.mode === "import";

  return (
    <>
      <div>
        <BackButton onClick={() => dispatch({ type: "go", screen: "start" })}>Back</BackButton>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 className="np-h">{isImport ? "Import your order." : "Review the project."}</h1>
          <p className="np-sub">Projects with notes, extras or special requests require a quote and a review by the GG team.</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button type="button" className="np-cta" onClick={() => dispatch({ type: "go", screen: "start" })}>
            Add project<i>+</i>
          </button>
          <label className="btn btn-outline" style={{ cursor: "pointer", height: 46, display: "inline-flex", alignItems: "center", gap: 8 }}>
            <UploadSimple className="icon" />
            Upload files
            <input
              type="file"
              multiple
              hidden
              onChange={(e) => {
                const count = e.target.files?.length ?? 0;
                if (count) dispatch({ type: "import-files", count });
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>
      <div className="npx-tabs">
        {tabs.map((t) => (
          <button key={t.key} type="button" className={state.tab === t.key ? "act" : ""} onClick={() => dispatch({ type: "set-tab", tab: t.key })}>
            {t.label}
            <b>{t.count}</b>
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 48 }}>
          <b style={{ color: "var(--navy)" }}>No projects here yet</b>
          <p className="text-sm muted" style={{ margin: "6px 0 0" }}>
            Add a project or upload files to start your batch.
          </p>
        </div>
      ) : (
        list.map(({ p, i }) => <BatchProjectCard key={p.id} project={p} index={i} batchNumber={state.batchNumber} dispatch={dispatch} />)
      )}
      <BatchBar state={state} dispatch={dispatch} />
    </>
  );
}

function ConfirmScreen({
  state,
  dispatch,
  identity,
}: {
  state: ReturnType<typeof newOrderReducer>;
  dispatch: React.Dispatch<Parameters<typeof newOrderReducer>[1]>;
  identity?: BusinessIdentity;
}) {
  const [sending, setSending] = useState(false);
  // Rótulo "[ RENDER XX% ]" do design system (gg-button.js: data-cad-dimension
  // só aparece quando data-cad-progress existe, ou seja, é um estado real de
  // carregamento, não um efeito de hover genérico). Aqui é o único botão do
  // site/plataforma com uma escrita de verdade no Supabase (submitBudgetRequest)
  // — simula um avanço plausível enquanto a chamada está em voo (sem fingir
  // conhecer o progresso real do servidor, que não existe nessa chamada única).
  const [sendProgress, setSendProgress] = useState(0);
  useEffect(() => {
    if (!sending) return;
    const id = setInterval(() => {
      setSendProgress((p) => (p < 90 ? p + Math.ceil((90 - p) / 6) : p));
    }, 220);
    return () => clearInterval(id);
  }, [sending]);
  const withEstimate = state.batch.filter((p) => p.est);
  const underQuote = state.batch.filter((p) => !p.est);
  const discount = volumeDiscount(state);
  const subtotalLo = withEstimate.reduce((sum, p) => sum + (p.est?.lo ?? 0), 0);
  const subtotalHi = withEstimate.reduce((sum, p) => sum + (p.est?.hi ?? 0), 0);
  const teeth = totalTeeth(state);

  async function send() {
    setSending(true);
    setSendProgress(8);
    try {
      await submitBudgetRequest({
        batch: state.batch,
        batchNumber: state.batchNumber,
        source: identity ? "site" : "platform",
        identity,
      });
    } finally {
      dispatch({ type: "send" });
    }
  }

  function range(lo: number, hi: number) {
    const a = money(lo * (1 - discount));
    const b = money(hi * (1 - discount));
    return lo === hi ? a : `${a} – ${b}`;
  }

  return (
    <>
      <div>
        <BackButton onClick={() => dispatch({ type: "go", screen: "batch" })}>Back</BackButton>
      </div>
      <div>
        <h1 className="np-h">Check the batch.</h1>
        <p className="np-sub">
          Batch · {state.batch.length} project{state.batch.length === 1 ? "" : "s"} · {teeth} teeth
        </p>
      </div>
      <div>
        <p className="np-steph">With estimate ({withEstimate.length})</p>
        {withEstimate.length ? (
          withEstimate.map((p) => (
            <div className="np-sum" key={p.id}>
              <div>
                <b style={{ color: "var(--navy)" }}>{p.name}</b>
                <br />
                <span className="text-sm muted">
                  {p.teeth} teeth · {p.est?.f} flat{p.est?.d ? ` + ${p.est.d} 3D sculpted` : ""}
                </span>
              </div>
              <div style={{ textAlign: "right", color: "var(--navy)", fontWeight: 600 }}>{range(p.est?.lo ?? 0, p.est?.hi ?? 0)}</div>
            </div>
          ))
        ) : (
          <p className="text-sm muted">No project here.</p>
        )}
        <p className="np-steph">Under GG review ({underQuote.length})</p>
        {underQuote.length ? (
          underQuote.map((p) => (
            <p className="text-sm" style={{ margin: "6px 0" }} key={p.id}>
              <b style={{ color: "var(--navy)" }}>{p.name}</b> <span className="muted">· open specs need review by the GG team</span>
            </p>
          ))
        ) : (
          <p className="text-sm muted">No project here.</p>
        )}
      </div>
      <div className="np-sum">
        <div>
          <div className="row">
            <span>Estimated subtotal</span>
            <span>{withEstimate.length ? range(subtotalLo, subtotalHi) : "—"}</span>
          </div>
          <div className="row">
            <span>Volume discount ({discount * 100}%)</span>
            <span>{discount ? "applied" : "—"}</span>
          </div>
          <div className="row t">
            <span>Estimated total</span>
            <span>{withEstimate.length ? range(subtotalLo, subtotalHi) : "—"}</span>
          </div>
          {underQuote.length > 0 && (
            <p className="text-sm muted">
              {underQuote.length} project{underQuote.length === 1 ? " is" : "s are"} under quote and left out of this total.
            </p>
          )}
        </div>
        <div className="np-note">
          <b>Volume benefit</b>
          <br />
          1–9 teeth: standard pricing · 10+ teeth: 10% off.
          <br />
          {teeth < 10 ? `Add ${10 - teeth} more teeth to unlock 10% off.` : "Your batch already has the 10% discount."}
          <br />
          <br />
          Our head designer confirms the final price in your budget.
        </div>
      </div>
      <label style={{ display: "flex", gap: 10, alignItems: "center", color: "var(--navy)", cursor: "pointer" }}>
        <input type="checkbox" checked={state.confirmChecked} onChange={(e) => dispatch({ type: "set-confirm", checked: e.target.checked })} />I reviewed and confirm this order&rsquo;s
        data
      </label>
      <div className="np-actions" style={{ justifyContent: "space-between" }}>
        <button type="button" className="np-link" onClick={() => dispatch({ type: "go", screen: "batch" })}>
          Back
        </button>
        <button
          type="button"
          className={`np-cta${sending ? " is-loading" : ""}`}
          disabled={!state.confirmChecked || sending}
          data-cad-dimension={sending ? `RENDER ${String(sendProgress).padStart(2, "0")}%` : undefined}
          onClick={send}
        >
          Send quote request<i>↗</i>
        </button>
      </div>
    </>
  );
}

function SentScreen({
  state,
  dispatch,
  doneHref,
  doneLabel,
}: {
  state: ReturnType<typeof newOrderReducer>;
  dispatch: React.Dispatch<Parameters<typeof newOrderReducer>[1]>;
  doneHref: string;
  doneLabel: string;
}) {
  return (
    <div className="card" style={{ maxWidth: 460, padding: 28 }}>
      <p style={{ fontWeight: 700, fontSize: 18, color: "var(--navy)" }}>Quote requested ✓</p>
      <p className="text-sm muted">
        Batch GG-{String(state.batchNumber).padStart(4, "0")} went to the GG team. Our head designer will confirm the price and get back to you soon.
      </p>
      <Link href={doneHref} className="np-cta" onClick={() => dispatch({ type: "reset" })}>
        {doneLabel}<i>↗</i>
      </Link>
    </div>
  );
}
