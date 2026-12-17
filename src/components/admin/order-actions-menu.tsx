"use client";

import {
  ArrowsClockwise,
  CaretDown,
  CheckCircle,
  ChatCircle,
  ClockCounterClockwise,
} from "@phosphor-icons/react/dist/ssr";
import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STAGES, type OrderStage } from "@/lib/mock/admin";
import { updateOrderStage } from "@/lib/orders/orders-actions";
import { GgModal } from "@/components/platform/gg-modal";
import { useGgToast } from "@/components/platform/gg-toast";

/**
 * Menu "Actions" do detalhe do pedido — markup e classes literais do
 * artefato (.dropdown / .dropdown-menu / .dropdown-item). "Approve" e
 * "Request revision" mudam a etapa direto; "Update stage" abre um
 * seletor com todas as etapas. "Send message to client" ainda não faz
 * nada de verdade (fica pra uma fase futura de mensageria).
 */
export function OrderActionsMenu({ orderId, stage }: { orderId: string; stage: OrderStage }) {
  const [open, setOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [picked, setPicked] = useState<OrderStage>(stage);
  const menuId = useId();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { toast, toastNode } = useGgToast();

  function setStage(next: OrderStage, successMessage: string) {
    setOpen(false);
    startTransition(async () => {
      const result = await updateOrderStage(orderId, next);
      if (result.ok) {
        toast(successMessage);
        router.refresh();
      }
    });
  }

  return (
    <div className="dropdown">
      <button
        type="button"
        className="btn btn-outline"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        disabled={pending}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
      >
        Actions
        <CaretDown className="icon" />
      </button>
      <div id={menuId} className="dropdown-menu" role="menu" hidden={!open}>
        <button
          type="button"
          className="dropdown-item"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setStage("delivered", "Order marked as delivered.")}
        >
          <CheckCircle className="icon" />
          Approve (mark as delivered)
        </button>
        <button
          type="button"
          className="dropdown-item"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setStage("needsRevision", "Revision requested.")}
        >
          <ClockCounterClockwise className="icon" />
          Request revision
        </button>
        <button
          type="button"
          className="dropdown-item"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setPicked(stage);
            setOpen(false);
            setPickerOpen(true);
          }}
        >
          <ArrowsClockwise className="icon" />
          Update stage
        </button>
        <button type="button" className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(false)}>
          <ChatCircle className="icon" />
          Send message to client
        </button>
      </div>

      {pickerOpen ? (
        <GgModal onClose={() => setPickerOpen(false)}>
          <h3>Update stage</h3>
          <div className="fld">
            <label>Stage</label>
            <select value={picked} onChange={(e) => setPicked(e.target.value as OrderStage)}>
              {ORDER_STAGES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16, justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-outline" onClick={() => setPickerOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-default"
              onClick={() => {
                setPickerOpen(false);
                setStage(picked, "Stage updated.");
              }}
            >
              Save
            </button>
          </div>
        </GgModal>
      ) : null}

      {toastNode}
    </div>
  );
}
