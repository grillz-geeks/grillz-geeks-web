import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

type BentoTileProps = {
  label: string;
  value: string | number;
  sub?: string;
  icon?: ComponentType<{ className?: string }>;
  /** Ícone é um dos renders 3D (ver Icon3D) — usa caixa maior, sem fundo circular. */
  icon3d?: boolean;
  tone?: "plain" | "navy" | "approve" | "late" | "design" | "done" | "review" | "wide";
  goLabel?: string;
  onClick?: () => void;
  className?: string;
};

/**
 * Tile "bento" de KPI — markup e classes literais do artefato aprovado
 * (.tile / .tile-top / .k / .ico / .v / .sub, ver
 * src/app/admin/admin-theme.css). Quando tem `onClick`, vira um botão
 * com a setinha ".tile-go" que aparece no hover (usado no tile de
 * "Budget requests", que abre a gaveta com todos os pedidos).
 */
export function BentoTile({ label, value, sub, icon: Icon, icon3d, tone = "plain", goLabel, onClick, className }: BentoTileProps) {
  const content = (
    <>
      <div className="tile-top">
        <span className="k">{label}</span>
        {Icon ? (
          <span className={icon3d ? "ico ico-3d" : "ico"}>
            <Icon className="icon" />
          </span>
        ) : null}
      </div>
      <div>
        <div className="v">{value}</div>
        {sub ? <div className="sub">{sub}</div> : null}
      </div>
      {goLabel ? (
        <span className="tile-go">
          {goLabel}
          <ArrowRight className="icon" />
        </span>
      ) : null}
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={cn("tile", tone, "tile-btn", className)} onClick={onClick}>
        {content}
      </button>
    );
  }

  return <div className={cn("tile", tone, className)}>{content}</div>;
}
