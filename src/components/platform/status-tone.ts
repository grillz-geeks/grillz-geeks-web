/**
 * Tons de status compartilhados por toda a plataforma (quadro de
 * produção, badges de pagamento/prioridade, etc.), vindos do visual
 * "PLATFORM SKIN v2" (ver src/app/platform.css, variáveis --s-*).
 */
export const STATUS_TONES = [
  "new",
  "design",
  "review",
  "approve",
  "done",
  "late",
  "muted",
] as const;

export type StatusTone = (typeof STATUS_TONES)[number];

export const TONE_BADGE_CLASS: Record<StatusTone, string> = {
  new: "bg-(--s-new)/25 text-(--navy-ink) ring-(--s-new)",
  design: "bg-(--s-design)/25 text-(--navy-ink) ring-(--s-design)",
  review: "bg-(--s-review)/25 text-(--navy-ink) ring-(--s-review)",
  approve: "bg-(--s-approve)/30 text-(--gold-d) ring-(--s-approve)",
  done: "bg-(--s-done)/25 text-(--navy-ink) ring-(--s-done)",
  late: "bg-(--s-late)/20 text-(--s-late) ring-(--s-late)",
  muted: "bg-muted text-muted-foreground ring-border",
};

export const TONE_DOT_CLASS: Record<StatusTone, string> = {
  new: "bg-(--s-new)",
  design: "bg-(--s-design)",
  review: "bg-(--s-review)",
  approve: "bg-(--s-approve)",
  done: "bg-(--s-done)",
  late: "bg-(--s-late)",
  muted: "bg-border",
};
