"use client";

import { Check, CaretDown, MagnifyingGlass } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  GOOGLE_TRANSLATE_LANGUAGES,
  getCurrentGoogleTranslateLanguage,
  setGoogleTranslateLanguage,
} from "@/lib/google-translate";

const LANGUAGE_NAME_BY_CODE = Object.fromEntries(
  GOOGLE_TRANSLATE_LANGUAGES.map((language) => [language.code, language.name]),
);

// O cookie não muda sozinho enquanto a página está aberta (a gente
// recarrega a página ao trocar), então não precisa de inscrição real.
function subscribe() {
  return () => {};
}

function getServerSnapshot() {
  return "en";
}

/** Combobox de idioma — classes/comportamento literais do artefato (.select-wrap). */
export function LanguagePicker() {
  const value = useSyncExternalStore(subscribe, getCurrentGoogleTranslateLanguage, getServerSnapshot);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const filtered = GOOGLE_TRANSLATE_LANGUAGES.filter((language) =>
    language.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="select-wrap" ref={wrapRef}>
      <button
        type="button"
        className="select-trigger"
        onClick={() => {
          setOpen((v) => !v);
          setQuery("");
          requestAnimationFrame(() => searchRef.current?.focus());
        }}
      >
        <span>{LANGUAGE_NAME_BY_CODE[value] ?? value}</span>
        <CaretDown className="icon muted" />
      </button>
      <div className="select-popover" hidden={!open}>
        <div className="select-search">
          <MagnifyingGlass className="icon muted" />
          <input
            ref={searchRef}
            placeholder="Search language…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="select-list">
          {filtered.length === 0 ? (
            <p className="text-sm muted" style={{ padding: 10 }}>
              No language found.
            </p>
          ) : (
            filtered.map((language) => (
              <div
                key={language.code}
                className={`select-item${language.code === value ? " selected" : ""}`}
                onClick={() => {
                  setGoogleTranslateLanguage(language.code);
                  setOpen(false);
                }}
              >
                <Check className="icon" />
                <span style={{ flex: 1 }}>{language.name}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
