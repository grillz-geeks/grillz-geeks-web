"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Upload, SlidersHorizontal } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Mode = "describe" | "upload" | "selector";

const STYLE_GROUPS = [
  { label: "Basic styles", options: ["Plain", "Open Face", "Bar", "Filler"] },
  { label: "Simple customs", options: ["Lettering", "Logo", "Flame", "Tribal"] },
  {
    label: "Complex customs",
    options: [
      "Stone Inlay",
      "Single Stone",
      "Iced Out",
      "Iced Out Solitaire",
      "Iced out stone inlay",
      "Mosaic Setting",
      "Sculpted",
      "Filigree Ornaments",
    ],
  },
];

/**
 * Formulário ainda não ligado ao banco de dados — por enquanto só
 * mostra uma confirmação local ao enviar, sem salvar nada de verdade.
 */
export function NewProjectForm() {
  const [mode, setMode] = useState<Mode>("describe");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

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

      {mode === "selector" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Arch</Label>
              <Select defaultValue="top">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="top">Top</SelectItem>
                  <SelectItem value="bottom">Bottom</SelectItem>
                  <SelectItem value="both">Top &amp; Bottom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Style</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a style" />
                </SelectTrigger>
                <SelectContent>
                  {STYLE_GROUPS.map((group) => (
                    <div key={group.label}>
                      <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                        {group.label}
                      </p>
                      {group.options.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </div>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Stones</Label>
              <Select defaultValue="none">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No stones</SelectItem>
                  <SelectItem value="zirconia">Zirconia</SelectItem>
                  <SelectItem value="diamond">Diamond</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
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

      <div className="flex gap-3">
        <Button type="submit">Submit request</Button>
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
