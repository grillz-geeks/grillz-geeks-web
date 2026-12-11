"use client";

import { useState } from "react";
import type { MockOrder } from "@/lib/mock/admin";
import { briefEstimate, briefMouthConfig, briefOf } from "@/lib/mock/order-brief";
import { MouthSvg } from "@/lib/ggx/mouth";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

/**
 * Ficha do pedido — o que o designer deve seguir. Markup/classes literais
 * do artefato (.ficha / .fl / .refs / .ficha-mouth, ver admin-theme.css).
 * Só o admin confirma o preço final — não é salvo de verdade ainda.
 */
export function OrderBriefCard({
  order,
  canConfirmPrice,
  split,
  myPartTeeth,
  onConfirmPrice,
}: {
  order: MockOrder;
  canConfirmPrice: boolean;
  split: { collaboratorName: string; teeth: number }[] | null;
  myPartTeeth: number | null;
  onConfirmPrice: (value: number) => void;
}) {
  const brief = briefOf(order);
  const mouthConfig = briefMouthConfig(brief);
  const [draftPrice, setDraftPrice] = useState("");
  const [confirmedPrice, setConfirmedPrice] = useState<number | null>(null);

  function handleConfirm() {
    const value = Number(draftPrice);
    if (!(value > 0)) return;
    setConfirmedPrice(value);
    onConfirmPrice(value);
  }

  return (
    <div className="card ficha">
      <div className="card-header">
        <p className="card-title">Order brief</p>
        <p className="card-description">What the client asked for. Follow this sheet.</p>
      </div>

      <dl className="detail-grid">
        <div>
          <dt>Teeth</dt>
          <dd>{brief.teeth}</dd>
        </div>
        <div>
          <dt>Arch</dt>
          <dd>{brief.arch}</dd>
        </div>
        <div>
          <dt>Finish</dt>
          <dd>
            {brief.metal} · {brief.finish}
            {brief.stones !== "None" ? ` · ${brief.stones}` : ""}
          </dd>
        </div>
        <div>
          <dt>Briefed via</dt>
          <dd>{brief.via}</dd>
        </div>
        <div>
          <dt>Pieces</dt>
          <dd>
            {brief.flat} flat{brief.d3 ? ` · ${brief.d3} 3D sculpted` : ""}
          </dd>
        </div>
        <div>
          <dt>Client estimate</dt>
          <dd>{briefEstimate(brief)}</dd>
        </div>
        {split && split.length ? (
          <div className="span-2">
            <dt>Split by teeth</dt>
            <dd>{split.map((p) => `${p.collaboratorName.split(" ")[0]} ${p.teeth}`).join(" · ")}</dd>
          </div>
        ) : null}
        {myPartTeeth != null ? (
          <div className="span-2">
            <dt>Your part</dt>
            <dd>
              {myPartTeeth} of {brief.teeth} teeth
            </dd>
          </div>
        ) : null}
      </dl>

      {canConfirmPrice ? (
        <>
          <p className="fl">Budget price</p>
          <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 8, flexWrap: "wrap" }}>
            <input
              className="input"
              type="number"
              min={0}
              step={1}
              placeholder="Final price (R$)"
              value={draftPrice}
              onChange={(e) => setDraftPrice(e.target.value)}
              style={{ width: 200 }}
            />
            <button type="button" className="btn btn-default" onClick={handleConfirm}>
              Confirm price
            </button>
            <span className="text-sm muted">
              {confirmedPrice ? `Confirmed · client sees ${formatCurrency(confirmedPrice)}` : "Not confirmed yet · client only sees the estimate"}
            </span>
          </div>
        </>
      ) : confirmedPrice ? (
        <p className="text-sm muted" style={{ margin: "10px 0 0" }}>
          Budget confirmed by the head designer: {formatCurrency(confirmedPrice)}
        </p>
      ) : null}

      <p className="fl">Arch design</p>
      <div className="ficha-mouth">
        <MouthSvg config={mouthConfig} />
      </div>

      <p className="fl">Visual references</p>
      {brief.refs > 0 ? (
        <div className="refs">
          {Array.from({ length: brief.refs }).map((_, i) => (
            <i key={i}>Ref {i + 1}</i>
          ))}
        </div>
      ) : (
        <p className="text-sm muted" style={{ margin: "6px 0 0" }}>
          No references sent.
        </p>
      )}

      {brief.brief ? (
        <>
          <p className="fl">Client briefing</p>
          <p className="ficha-brief">{brief.brief}</p>
        </>
      ) : null}
    </div>
  );
}
