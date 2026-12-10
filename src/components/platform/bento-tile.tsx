import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

type BentoTileProps = {
  label: string;
  value: string;
  icon?: ComponentType<{ className?: string }>;
  tone?: "default" | "navy";
  className?: string;
};

/** Cartão "bento" de KPI (Dashboard), no visual novo da plataforma. */
export function BentoTile({ label, value, icon: Icon, tone = "default", className }: BentoTileProps) {
  const isNavy = tone === "navy";
  return (
    <div
      className={cn(
        "noise-block relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl p-5",
        isNavy ? "bg-(--navy) text-white" : "border border-(--sidebar-border) bg-card text-card-foreground",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          className={cn(
            "font-mono-platform text-xs",
            isNavy ? "text-white/70" : "text-muted-foreground",
          )}
        >
          {label}
        </p>
        {Icon ? (
          <Icon className={cn("size-4", isNavy ? "text-(--gold)" : "text-(--navy)/60")} />
        ) : null}
      </div>
      <p className={cn("font-display text-3xl", isNavy ? "text-(--gold)" : "text-(--navy)")}>{value}</p>
    </div>
  );
}
