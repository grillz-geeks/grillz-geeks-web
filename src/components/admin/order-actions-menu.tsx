"use client";

import {
  ArrowsClockwise,
  CaretDown,
  CheckCircle,
  ChatCircle,
  ClockCounterClockwise,
} from "@phosphor-icons/react/dist/ssr";
import { useId, useState } from "react";

/**
 * Menu "Actions" do detalhe do pedido — markup e classes literais do
 * artefato (.dropdown / .dropdown-menu / .dropdown-item). Por
 * enquanto os itens não fazem nada de verdade ainda (mesma lógica de
 * "tela só" do resto da plataforma).
 */
export function OrderActionsMenu() {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  return (
    <div className="dropdown">
      <button
        type="button"
        className="btn btn-outline"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
      >
        Actions
        <CaretDown className="icon" />
      </button>
      <div id={menuId} className="dropdown-menu" role="menu" hidden={!open}>
        <button type="button" className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(false)}>
          <CheckCircle className="icon" />
          Approve (mark as delivered)
        </button>
        <button type="button" className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(false)}>
          <ClockCounterClockwise className="icon" />
          Request revision
        </button>
        <button type="button" className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(false)}>
          <ArrowsClockwise className="icon" />
          Update stage
        </button>
        <button type="button" className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(false)}>
          <ChatCircle className="icon" />
          Send message to client
        </button>
      </div>
    </div>
  );
}
