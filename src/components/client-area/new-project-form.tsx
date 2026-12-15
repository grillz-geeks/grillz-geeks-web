"use client";

import Link from "next/link";
import { useReducer, useState, type FormEvent } from "react";
import { Upload, SlidersHorizontal, UploadSimple } from "@phosphor-icons/react/dist/ssr";
import { ToothSelector } from "./tooth-selector";
import { estimate, money } from "@/lib/ggx/design-estimate";
import { INITIAL_SELECTOR_STATE, selectorReducer } from "@/lib/ggx/tooth-selector-state";

type Mode = "describe" | "upload" | "selector";

const MODES: { value: Mode; label: string; icon?: typeof Upload }[] = [
  { value: "describe", label: "Describe" },
  { value: "upload", label: "Upload", icon: Upload },
  { value: "selector", label: "Selector", icon: SlidersHorizontal },
];

/**
 * Markup e classes literais do artefato Área do cliente (seção "New
 * project" — .segmented / .field / .label / .textarea / .upload-drop /
 * .btn), ver src/app/app/client-theme.css. A aba "Selector" usa o
 * seletor "Design it" real (ToothSelector, task #35) em vez dos selects
 * simples do artefato — decisão já aprovada pela Thais.
 *
 * Formulário ainda não ligado ao banco de dados — por enquanto só
 * mostra uma confirmação local ao enviar, sem salvar nada de verdade.
 */
export function NewProjectForm() {
  const [mode, setMode] = useState<Mode>("describe");
  const [submitted, setSubmitted] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [selector, dispatch] = useReducer(selectorReducer, INITIAL_SELECTOR_STATE);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "selector" && !reviewing) {
      setReviewing(true);
      return;
    }
    setSubmitted(true);
  }

  const teeth = selector.top.length + selector.bot.length + Object.keys(selector.gaps).length;
  const est = estimate(selector);

  if (submitted) {
    return (
      <div className="card" style={{ maxWidth: 420 }}>
        <p style={{ fontWeight: 600 }}>Request submitted ✓</p>
        <p className="text-sm muted">We will prepare a budget and get back to you soon.</p>
        <Link href="/app/projects" className="btn btn-default" style={{ width: "fit-content" }}>
          Back to my projects
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div className="segmented" style={{ width: "fit-content" }}>
        {MODES.map((option) => (
          <button
            key={option.value}
            type="button"
            className={mode === option.value ? "active" : ""}
            onClick={() => setMode(option.value)}
          >
            {option.icon && <option.icon className="icon" />}
            {option.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {mode === "describe" && (
          <>
            <div className="field">
              <label className="label" htmlFor="briefing">
                Briefing
              </label>
              <textarea
                id="briefing"
                name="briefing"
                className="textarea"
                rows={6}
                placeholder="Describe what you have in mind: style, material, deadline, references…"
              />
            </div>
            <div className="field">
              <label className="label">References</label>
              <div className="upload-drop text-sm muted">
                <UploadSimple className="icon" style={{ fontSize: 20 }} />
                Upload reference images or files (coming soon).
              </div>
            </div>
          </>
        )}

        {mode === "upload" && (
          <>
            <div className="field">
              <label className="label">Design file</label>
              <div className="upload-drop">
                <UploadSimple className="icon" style={{ fontSize: 24 }} />
                <p className="text-sm" style={{ fontWeight: 600 }}>
                  Drop a file here or click to upload
                </p>
                <p className="text-xs muted">STL, PDF or image — up to 25MB (coming soon)</p>
              </div>
            </div>
            <div className="field">
              <label className="label" htmlFor="upload-notes">
                Notes (optional)
              </label>
              <textarea
                id="upload-notes"
                name="notes"
                className="textarea"
                rows={3}
                placeholder="Anything we should know about this file…"
              />
            </div>
          </>
        )}

        {mode === "selector" && !reviewing && (
          <>
            <ToothSelector state={selector} dispatch={dispatch} />
            <div className="field">
              <label className="label" htmlFor="selector-notes">
                Notes (optional)
              </label>
              <textarea
                id="selector-notes"
                name="notes"
                className="textarea"
                rows={3}
                placeholder="Anything else we should know…"
              />
            </div>
          </>
        )}

        {mode === "selector" && reviewing && (
          <div className="card" style={{ maxWidth: 420 }}>
            <p style={{ fontWeight: 600 }}>Review your brief</p>
            <dl className="grid-2" style={{ marginTop: 16 }}>
              <div>
                <dt className="label">Teeth</dt>
                <dd>{teeth || "—"}</dd>
              </div>
              <div>
                <dt className="label">Metal · finish · stones</dt>
                <dd>
                  {selector.metal} · {selector.finish} · {selector.stones}
                </dd>
              </div>
              <div style={{ gridColumn: "span 2" }}>
                <dt className="label">Estimated price</dt>
                <dd>
                  {est.custom
                    ? "No price preview · custom artwork is quoted by our head designer"
                    : est.f + est.d
                      ? `${est.lo === est.hi ? money(est.lo) : `${money(est.lo)} – ${money(est.hi)}`} · confirmed by our head designer`
                      : "—"}
                </dd>
              </div>
            </dl>
            <button type="button" className="btn btn-outline" style={{ width: "fit-content" }} onClick={() => setReviewing(false)}>
              Back to selector
            </button>
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button
          type="submit"
          className="btn btn-default"
          disabled={mode === "selector" && !reviewing && teeth === 0 && selector.imgs.length === 0 && selector.texts.length === 0}
        >
          {mode === "selector" && !reviewing ? "Review" : "Submit request"}
        </button>
        <Link href="/app/projects" className="btn btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
