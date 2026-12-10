import { TONE_BADGE_CLASS, type StatusTone } from "@/components/platform/status-tone";
import { cn } from "@/lib/utils";

/** Badge de status com as cores novas (tons --s-*, ver status-tone.ts). */
export function ToneBadge({
  tone,
  children,
  className,
}: {
  tone: StatusTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 rounded-4xl px-2 py-0.5 font-mono-platform text-[11px] font-medium whitespace-nowrap ring-1 ring-inset",
        TONE_BADGE_CLASS[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
