"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon3D } from "@/components/platform/icon3d";
import { getActivityLog } from "@/lib/bug-reports/activity-log";
import { submitBugReport } from "@/lib/bug-reports/actions";

type Step = "idle" | "capturing" | "selecting" | "review";
type SendStatus = "idle" | "sending" | "sent" | "error";

type Rect = { x: number; y: number; w: number; h: number };

function defaultDescription(pathname: string) {
  const log = getActivityLog();
  const header = `Screen: ${pathname}\n\nRecent actions:\n`;
  const body = log.length ? log.join("\n") : "(no recent actions logged)";
  return `${header}${body}\n\n---\nWhat went wrong:\n`;
}

/**
 * Botão "Report a bug" da topbar (ao lado do sino de notificações, em
 * todos os perfis — ver src/components/platform/topbar.tsx). Tira um
 * print da tela, deixa a pessoa selecionar só a área do bug, e abre um
 * dropdown (igual ao de notificações — .notifwrap/.notifpanel, ver
 * admin-theme.css / client-theme.css) com o print já anexado e uma
 * descrição pré-preenchida com as últimas ações feitas na plataforma,
 * que a pessoa pode complementar antes de mandar por e-mail pro time.
 */
export function BugReportButton() {
  const pathname = usePathname();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>("idle");
  const [selection, setSelection] = useState<Rect | null>(null);
  const [croppedUrl, setCroppedUrl] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [bugNumber, setBugNumber] = useState<number | null>(null);
  const [captureUrl, setCaptureUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  function reset() {
    setStep("idle");
    setSelection(null);
    setCroppedUrl(null);
    setCaptureUrl(null);
    canvasRef.current = null;
  }

  async function startCapture() {
    setStep("capturing");
    // Tira do DOM, só durante a captura, o que o widget do Google Tradutor
    // injeta (ver google-translate-loader.tsx) — ele carrega CSS/imagens de
    // translate.google.com e gstatic.com, e o html-to-image trava tentando
    // ler esses recursos de outro domínio. Devolve tudo no lugar depois,
    // dê certo ou não a captura.
    const removed: { el: Element; parent: Node; next: Node | null }[] = [];
    document
      .querySelectorAll(
        '#google_translate_element, .skiptranslate, [id^="goog-gt-"], iframe.goog-te-banner-frame, link[href*="google.com"], link[href*="gstatic.com"], script[src*="google.com"]',
      )
      .forEach((el) => {
        if (el.parentNode) {
          removed.push({ el, parent: el.parentNode, next: el.nextSibling });
          el.remove();
        }
      });

    try {
      // html-to-image desenha a página de verdade (via <foreignObject> de
      // SVG, renderizado pelo próprio navegador) em vez de reimplementar o
      // CSS na mão — por isso lida bem com oklch()/lab() (cores do design
      // system) e com os ícones em SVG, ao contrário de libs mais antigas
      // (ex: html2canvas), que travam ou falham nessas cores.
      const { toCanvas } = await import("html-to-image");
      const capture = toCanvas(document.documentElement, {
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#ffffff",
        skipFonts: true,
        style: { margin: "0" },
      });
      // Watchdog: não deixa o botão preso em "capturing" se algo (ex: uma
      // imagem externa lenta) travar a captura.
      const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 8000));
      const canvas = await Promise.race([capture, timeout]);
      canvasRef.current = canvas;
      setCaptureUrl(canvas.toDataURL("image/png"));
      setSelection(null);
      setStep("selecting");
    } catch {
      setStep("idle");
    } finally {
      removed.reverse().forEach(({ el, parent, next }) => parent.insertBefore(el, next));
    }
  }

  function handlePointerDown(event: React.PointerEvent) {
    const bounds = overlayRef.current?.getBoundingClientRect();
    if (!bounds) return;
    dragStart.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    setSelection({ x: dragStart.current.x, y: dragStart.current.y, w: 0, h: 0 });
  }

  function handlePointerMove(event: React.PointerEvent) {
    if (!dragStart.current) return;
    const bounds = overlayRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const curX = event.clientX - bounds.left;
    const curY = event.clientY - bounds.top;
    setSelection({
      x: Math.min(dragStart.current.x, curX),
      y: Math.min(dragStart.current.y, curY),
      w: Math.abs(curX - dragStart.current.x),
      h: Math.abs(curY - dragStart.current.y),
    });
  }

  function handlePointerUp() {
    dragStart.current = null;
    const canvas = canvasRef.current;
    const bounds = overlayRef.current?.getBoundingClientRect();
    if (!canvas || !bounds || !selection || selection.w < 8 || selection.h < 8) {
      setSelection(null);
      return;
    }

    const scaleX = canvas.width / bounds.width;
    const scaleY = canvas.height / bounds.height;
    const crop = document.createElement("canvas");
    crop.width = Math.round(selection.w * scaleX);
    crop.height = Math.round(selection.h * scaleY);
    const ctx = crop.getContext("2d");
    ctx?.drawImage(
      canvas,
      selection.x * scaleX,
      selection.y * scaleY,
      selection.w * scaleX,
      selection.h * scaleY,
      0,
      0,
      crop.width,
      crop.height,
    );

    setCroppedUrl(crop.toDataURL("image/png"));
    setDescription(defaultDescription(pathname));
    setSendStatus("idle");
    setBugNumber(null);
    setStep("review");
  }

  useEffect(() => {
    if (step !== "selecting") return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") reset();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [step]);

  useEffect(() => {
    if (step !== "review") return;
    function handlePointer(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) reset();
    }
    document.addEventListener("mousedown", handlePointer);
    return () => document.removeEventListener("mousedown", handlePointer);
  }, [step]);

  async function handleSend() {
    setSendStatus("sending");
    const result = await submitBugReport({
      description,
      pageUrl: pathname,
      screenshotDataUrl: croppedUrl,
    });
    setBugNumber(result.number);
    if (result.ok) {
      setSendStatus("sent");
      setTimeout(reset, 1600);
    } else {
      setSendStatus("error");
    }
  }

  return (
    <>
      <div className="notifwrap" ref={wrapRef}>
        <button
          type="button"
          className="roundbtn"
          aria-label="Report a bug"
          aria-haspopup="true"
          aria-expanded={step === "review"}
          disabled={step === "capturing"}
          onClick={startCapture}
        >
          <span className="bug3d-wrap">
            <Icon3D name="bug" className="bug3d" size={24} />
          </span>
        </button>

        <div className="notifpanel bugpanel" hidden={step !== "review"}>
          <div className="np-head">
            <div className="np-top">
              <h3>Report a bug</h3>
            </div>
          </div>
          <div className="bugp-body">
            {croppedUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- preview de uma imagem gerada no navegador (data URL), não um asset do projeto
              <img src={croppedUrl} alt="Selected area" className="bugp-shot" />
            )}
            <textarea
              className="textarea"
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What went wrong?"
            />
            {sendStatus === "error" && (
              <p className="bugp-msg err">Report #{bugNumber} saved, but the email could not be sent (check RESEND_API_KEY).</p>
            )}
            {sendStatus === "sent" && <p className="bugp-msg ok">Sent — bug #{bugNumber} ✓</p>}
            <div className="bugp-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={reset} disabled={sendStatus === "sending"}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-default btn-sm"
                onClick={handleSend}
                disabled={sendStatus === "sending" || sendStatus === "sent"}
              >
                {sendStatus === "sending" ? "Sending…" : sendStatus === "sent" ? "Sent ✓" : "Send"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {step === "selecting" && captureUrl && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-[300] cursor-crosshair touch-none select-none"
          style={{ backgroundImage: `url(${captureUrl})`, backgroundSize: "100% 100%" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          <div className="absolute inset-0 bg-black/40" />
          {selection && (
            <div
              className="absolute border-2 border-(--gold) bg-transparent shadow-[0_0_0_2000px_rgba(0,0,0,0.4)]"
              style={{ left: selection.x, top: selection.y, width: selection.w, height: selection.h }}
            />
          )}
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-medium text-(--navy) shadow-lg">
            Drag to select the area with the bug — Esc to cancel
          </div>
          <button
            type="button"
            className="absolute top-4 right-4 rounded-full bg-white px-3 py-2 text-sm font-medium text-(--navy) shadow-lg"
            onClick={reset}
            onPointerDown={(e) => e.stopPropagation()}
          >
            Cancel
          </button>
        </div>
      )}
    </>
  );
}
