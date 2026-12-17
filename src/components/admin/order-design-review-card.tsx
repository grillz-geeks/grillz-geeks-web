"use client";

import { useState } from "react";
import { Upload } from "@phosphor-icons/react/dist/ssr";
import type { DesignPin, DesignVersion, OrderDesign } from "@/lib/mock/design-review";
import { MouthSvg, type MouthConfig } from "@/lib/ggx/mouth";

function versionConfig(version: DesignVersion): MouthConfig {
  const top = version.arches.find((a) => a.a === "top");
  const bottom = version.arches.find((a) => a.a === "bottom");
  const config: MouthConfig = {};
  if (top) config.top = { n: top.n, m: top.m, s: top.s };
  if (bottom) config.bottom = { n: bottom.n, m: bottom.m, s: bottom.s };
  return config;
}

function versionLabel(version: DesignVersion) {
  const top = version.arches.find((a) => a.a === "top");
  const bottom = version.arches.find((a) => a.a === "bottom");
  return [top ? `Top · ${top.n} teeth` : null, bottom ? `Bottom · ${bottom.n} teeth` : null].filter(Boolean).join("  ·  ");
}

function DesignStage({
  version,
  pins,
  commentMode,
  small,
  onPinClick,
  onStageClick,
}: {
  version: DesignVersion;
  pins: DesignPin[];
  commentMode: boolean;
  small: boolean;
  onPinClick?: (pin: DesignPin) => void;
  onStageClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}) {
  const versionPins = small ? [] : pins.filter((p) => p.ver === version.id);
  return (
    <div className={`ds${commentMode ? " commenting" : ""}${small ? " small" : ""}`} onClick={onStageClick}>
      <div className="ds-arches">
        <div className="ds-a">
          <div className="bp-scene ds-scene">
            <MouthSvg config={versionConfig(version)} zoom={small ? 8 : 0} />
          </div>
          <span className="ds-l">{versionLabel(version)}</span>
        </div>
      </div>
      {versionPins.map((p) => (
        <button
          key={p.id}
          type="button"
          className={`pin${p.resolved ? " done" : ""}`}
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
          onClick={(e) => {
            e.stopPropagation();
            onPinClick?.(p);
          }}
        >
          <b>{p.n}</b>
          <span>
            {p.text}
            <em>
              {p.author}
              {p.resolved ? " · resolved" : ""}
            </em>
          </span>
        </button>
      ))}
    </div>
  );
}

function ThreadsPanel({
  pins,
  filter,
  focusId,
  onFilterChange,
  onResolveToggle,
  onReply,
}: {
  pins: DesignPin[];
  filter: "open" | "done";
  focusId: string | null;
  onFilterChange: (f: "open" | "done") => void;
  onResolveToggle: (id: string) => void;
  onReply: (id: string, text: string) => void;
}) {
  const open = pins.filter((p) => !p.resolved);
  const done = pins.filter((p) => p.resolved);
  const list = filter === "open" ? open : done;

  return (
    <aside className="th-panel">
      <div className="th-head">
        <b>Comments</b>
        <div className="th-tabs">
          <button type="button" className={filter === "open" ? "on" : ""} onClick={() => onFilterChange("open")}>
            Open {open.length}
          </button>
          <button type="button" className={filter === "done" ? "on" : ""} onClick={() => onFilterChange("done")}>
            Resolved {done.length}
          </button>
        </div>
      </div>
      <div className="th-list">
        {list.length ? (
          list.map((p) => (
            <article key={p.id} className={`th${p.resolved ? " res" : ""}${p.id === focusId ? " focus" : ""}`}>
              <header>
                <span className="pn">{p.n}</span>
                <b>{p.author}</b>
                <em>{p.date || "today"}</em>
                <button type="button" className="th-ck" onClick={() => onResolveToggle(p.id)}>
                  {p.resolved ? "Reopen" : "✓ Resolve"}
                </button>
              </header>
              <p>{p.text}</p>
              {(p.replies ?? []).map((r, i) => (
                <div key={i} className="th-r">
                  <b>{r.author}</b>
                  {r.text}
                </div>
              ))}
              {!p.resolved ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const input = e.currentTarget.querySelector("input");
                    const text = input?.value.trim();
                    if (!text) return;
                    onReply(p.id, text);
                    if (input) input.value = "";
                  }}
                >
                  <input placeholder="Reply…" aria-label="Reply" />
                  <button type="submit">Send</button>
                </form>
              ) : null}
            </article>
          ))
        ) : (
          <p className="th-empty">{filter === "open" ? "No open comments on this version." : "Nothing resolved yet."}</p>
        )}
      </div>
    </aside>
  );
}

/**
 * Versões de design + comentários com "pins" — porte de `designReview`/
 * `stageHtml`/`threadsPanel` do artefato (.ds / .ds-tabs / .ds-split /
 * .pin / .pin-draft / .th-panel, ver admin-theme.css).
 */
export function OrderDesignReviewCard({
  design,
  who,
  canUpload,
  onUpload,
  onPin,
  onResolve,
}: {
  design: OrderDesign;
  who: string;
  canUpload: boolean;
  onUpload: (versionId: string) => void;
  onPin: (pin: DesignPin) => void;
  onResolve: (pin: DesignPin, resolved: boolean) => void;
}) {
  const [versions, setVersions] = useState(design.versions);
  const [pins, setPins] = useState(design.pins);
  const [cur, setCur] = useState(versions[versions.length - 1].id);
  const [compare, setCompare] = useState(false);
  const [mode, setMode] = useState(false);
  const [threadFilter, setThreadFilter] = useState<"open" | "done">("open");
  const [focusId, setFocusId] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ x: number; y: number } | null>(null);
  const [draftText, setDraftText] = useState("");

  const current = versions.find((v) => v.id === cur) ?? versions[0];
  const currentPins = pins.filter((p) => p.ver === cur);

  function handlePinClick(pin: DesignPin) {
    setThreadFilter(pin.resolved ? "done" : "open");
    setFocusId(pin.id);
  }

  function handleStageClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!mode) return;
    const target = e.target as HTMLElement;
    if (target.closest(".pin") || target.closest(".pin-draft")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setDraft({ x: Math.min(x, 62), y: Math.min(y, 58) });
    setDraftText("");
  }

  function addPin() {
    const text = draftText.trim();
    if (!text || !draft) return;
    const pin: DesignPin = {
      id: String(Date.now()),
      n: currentPins.length + 1,
      ver: cur,
      x: draft.x,
      y: draft.y,
      text,
      author: who,
      resolved: false,
      replies: [],
      date: new Date().toISOString().slice(0, 10),
    };
    setPins((prev) => [...prev, pin]);
    setMode(false);
    setDraft(null);
    onPin(pin);
  }

  function resolveToggle(id: string) {
    const target = pins.find((p) => p.id === id);
    if (!target) return;
    const next: DesignPin = { ...target, resolved: !target.resolved };
    setPins((prev) => prev.map((p) => (p.id === id ? next : p)));
    onResolve(next, next.resolved);
  }

  function reply(id: string, text: string) {
    setPins((prev) => prev.map((p) => (p.id === id ? { ...p, replies: [...(p.replies ?? []), { author: who, text }] } : p)));
  }

  function uploadNewVersion() {
    const nid = `v${versions.length + 1}`;
    const newVersion: DesignVersion = {
      id: nid,
      note: "Revised after feedback",
      date: new Date().toISOString().slice(0, 10),
      arches: current.arches.map((a) => ({ ...a, n: Math.min(a.n + 2, 8) })),
    };
    setVersions((prev) => [...prev, newVersion]);
    setCur(nid);
    setCompare(false);
    onUpload(nid);
  }

  return (
    <div className="card">
      <div className="card-header">
        <p className="card-title">Design versions &amp; feedback</p>
        <p className="card-description">Compare versions side by side and read the client&apos;s comments pinned on the design.</p>
      </div>

      <div className="ds-tabs">
        {versions.map((v) => (
          <button
            key={v.id}
            type="button"
            className={!compare && v.id === cur ? "on" : ""}
            onClick={() => {
              setCur(v.id);
              setCompare(false);
            }}
          >
            {v.id}
          </button>
        ))}
        {versions.length > 1 ? (
          <button type="button" className={`cmp${compare ? " on" : ""}`} onClick={() => setCompare((c) => !c)}>
            Compare
          </button>
        ) : null}
      </div>

      {compare ? (
        <div className="ds-cmp">
          {versions.slice(-3).map((v) => (
            <div key={v.id}>
              <p className="ds-cap">
                {v.id} · {v.note}
              </p>
              <DesignStage version={v} pins={pins} commentMode={false} small />
            </div>
          ))}
        </div>
      ) : (
        <div className="ds-split">
          <div className="ds-left">
            <p className="ds-cap">
              {current.id} · {current.note} <span className="muted">· {current.date}</span>
            </p>
            <div style={{ position: "relative" }}>
              <DesignStage version={current} pins={pins} commentMode={mode} small={false} onPinClick={handlePinClick} onStageClick={handleStageClick} />
              {draft ? (
                <div className="pin-draft" style={{ left: `${draft.x}%`, top: `${draft.y}%` }} onClick={(e) => e.stopPropagation()}>
                  <textarea
                    rows={2}
                    placeholder="What should change here?"
                    autoFocus
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                  />
                  <div>
                    <button type="button" className="btn btn-sm btn-default" onClick={addPin}>
                      Add
                    </button>
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => setDraft(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
            <div className="ds-tools">
              <button type="button" className={`btn btn-sm ${mode ? "btn-default" : "btn-outline"}`} onClick={() => setMode((m) => !m)}>
                {mode ? "Click on the design to place a comment…" : "Add comment on design"}
              </button>
              {canUpload ? (
                <button type="button" className="btn btn-sm btn-outline" onClick={uploadNewVersion}>
                  <Upload className="icon" />
                  Upload new version
                </button>
              ) : null}
            </div>
          </div>
          <ThreadsPanel pins={currentPins} filter={threadFilter} focusId={focusId} onFilterChange={setThreadFilter} onResolveToggle={resolveToggle} onReply={reply} />
        </div>
      )}
    </div>
  );
}
