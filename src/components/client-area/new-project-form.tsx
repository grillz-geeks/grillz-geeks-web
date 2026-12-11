"use client";

import Link from "next/link";
import { useReducer, useState, type FormEvent } from "react";
import { Upload, SlidersHorizontal } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToothSelector } from "./tooth-selector";
import { estimate, money } from "@/lib/ggx/design-estimate";
import { INITIAL_SELECTOR_STATE, selectorReducer } from "@/lib/ggx/tooth-selector-state";

type Mode = "describe" | "upload" | "selector";

/**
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
      <div className="max-w-xl rounded-lg border bg-card p-6 text-sm">
        <p className="font-medium">Request submitted ✓</p>
        <p className="mt-1 text-muted-foreground">
          We will prepare a budget and get back to you soon.
        </p>
        <Button
          nativeButton={false}
          className="mt-4"
          render={<Link href="/app/projects">Back to my projects</Link>}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
      <div className="inline-flex gap-1 rounded-full border bg-muted p-1">
        {(
          [
            { value: "describe" as const, label: "Describe" },
            { value: "upload" as const, label: "Upload", icon: Upload },
            { value: "selector" as const, label: "Selector", icon: SlidersHorizontal },
          ]
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setMode(option.value)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              mode === option.value
                ? "bg-background shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {option.icon && <option.icon className="size-4" />}
            {option.label}
          </button>
        ))}
      </div>

      {mode === "describe" && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="briefing">Briefing</Label>
            <Textarea
              id="briefing"
              name="briefing"
              rows={6}
              placeholder="Describe what you have in mind: style, material, deadline, references…"
            />
          </div>
          <div className="space-y-1.5">
            <Label>References</Label>
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              Upload reference images or files (coming soon).
            </div>
          </div>
        </>
      )}

      {mode === "upload" && (
        <>
          <div className="space-y-1.5">
            <Label>Design file</Label>
            <div className="rounded-lg border border-dashed p-6 text-center">
              <p className="text-sm font-medium">Drop a file here or click to upload</p>
              <p className="mt-1 text-xs text-muted-foreground">
                STL, PDF or image — up to 25MB (coming soon)
              </p>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="upload-notes">Notes (optional)</Label>
            <Textarea
              id="upload-notes"
              name="notes"
              rows={3}
              placeholder="Anything we should know about this file…"
            />
          </div>
        </>
      )}

      {mode === "selector" && !reviewing && (
        <>
          <ToothSelector state={selector} dispatch={dispatch} />
          <div className="space-y-1.5">
            <Label htmlFor="selector-notes">Notes (optional)</Label>
            <Textarea
              id="selector-notes"
              name="notes"
              rows={3}
              placeholder="Anything else we should know…"
            />
          </div>
        </>
      )}

      {mode === "selector" && reviewing && (
        <div className="max-w-xl rounded-lg border bg-card p-6 text-sm">
          <p className="font-medium">Review your brief</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Teeth</dt>
              <dd>{teeth || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Metal · finish · stones</dt>
              <dd>
                {selector.metal} · {selector.finish} · {selector.stones}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">Estimated price</dt>
              <dd>
                {est.custom
                  ? "No price preview · custom artwork is quoted by our head designer"
                  : est.f + est.d
                    ? `${est.lo === est.hi ? money(est.lo) : `${money(est.lo)} – ${money(est.hi)}`} · confirmed by our head designer`
                    : "—"}
              </dd>
            </div>
          </dl>
          <Button type="button" variant="outline" className="mt-4" onClick={() => setReviewing(false)}>
            Back to selector
          </Button>
        </div>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={mode === "selector" && !reviewing && teeth === 0 && selector.imgs.length === 0 && selector.texts.length === 0}>
          {mode === "selector" && !reviewing ? "Review" : "Submit request"}
        </Button>
        <Button
          nativeButton={false}
          type="button"
          variant="outline"
          render={<Link href="/app/projects">Cancel</Link>}
        />
      </div>
    </form>
  );
}
