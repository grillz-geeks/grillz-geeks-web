"use client";

import { useEffect, useState } from "react";

/**
 * Toast — porte de `GGX.toast` (.ggtoast, ver admin-theme.css). Mantido
 * localmente no card que o usa (não precisa de um provedor global ainda).
 */
export function useGgToast() {
  const [message, setMessage] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!message) return;
    const outTimer = setTimeout(() => setLeaving(true), 2400);
    const removeTimer = setTimeout(() => setMessage(null), 2900);
    return () => {
      clearTimeout(outTimer);
      clearTimeout(removeTimer);
    };
  }, [message]);

  function toast(msg: string) {
    setLeaving(false);
    setMessage(msg);
  }

  const node = message ? <div className={`ggtoast${leaving ? " out" : ""}`}>{message}</div> : null;

  return { toast, toastNode: node };
}
