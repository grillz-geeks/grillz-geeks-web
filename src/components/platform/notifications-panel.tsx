"use client";

import {
  Bell,
  CheckCircle,
  CreditCard,
  Folder,
  PencilSimple,
  FileText,
  UploadSimple,
} from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/notifications/notifications-actions";
import { Icon3D } from "@/components/platform/icon3d";
import type { MockNotification, NotificationKind } from "@/lib/mock/notifications";

const ICON: Record<NotificationKind, ComponentType<{ className?: string }>> = {
  moved: Folder,
  upload: UploadSimple,
  edit: PencilSimple,
  comment: FileText,
  assign: Folder,
  approval: CheckCircle,
  done: CheckCircle,
  paid: CreditCard,
  late: CreditCard,
  money: CreditCard,
  budget: FileText,
  info: Bell,
};

const TONE: Record<NotificationKind, string> = {
  moved: "design",
  upload: "design",
  edit: "review",
  comment: "review",
  assign: "approve",
  approval: "approve",
  done: "done",
  paid: "done",
  late: "late",
  money: "late",
  budget: "approve",
  info: "",
};

type Filter = "all" | "unread";

/**
 * Painel de notificações da topbar (.notifwrap / .notifpanel / .np-*,
 * classes literais do artefato aprovado, ver src/app/app/client-theme.css
 * e src/app/admin/admin-theme.css). Estado de "lido" é só local — não
 * existe notificação de verdade ainda (ver src/lib/mock/notifications.ts).
 */
export function NotificationsPanel({ items }: { items: (MockNotification & { read?: boolean })[] }) {
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [read, setRead] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(items.filter((item) => item.read).map((item) => [item.id, true])),
  );

  const unreadCount = items.filter((item) => !read[item.id]).length;
  const shown = items.filter((item) => filter === "all" || !read[item.id]);
  const grouped = (["new", "earlier"] as const).map((group) => ({
    group,
    items: shown.filter((item) => item.group === group),
  }));

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  function openItem(item: MockNotification) {
    setRead((current) => ({ ...current, [item.id]: true }));
    setOpen(false);
    void markNotificationRead(item.id);
    if (item.href) router.push(item.href);
  }

  return (
    <div className="notifwrap" ref={wrapRef}>
      <button
        type="button"
        className="roundbtn"
        aria-label="Notifications"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setFilter("all");
        }}
      >
        <span className="bell3d-wrap">
          <Icon3D name={unreadCount > 0 ? "bellNotif" : "bell"} className="bell3d" size={24} />
        </span>
        {unreadCount > 0 && <i aria-hidden="true" className="dot" />}
      </button>

      <div className="notifpanel" hidden={!open}>
        <div className="np-head">
          <div className="np-top">
            <h3>Notifications</h3>
            <button
              type="button"
              className="np-all"
              disabled={unreadCount === 0}
              onClick={() => {
                setRead(Object.fromEntries(items.map((item) => [item.id, true])));
                void markAllNotificationsRead(items.filter((item) => !item.read).map((item) => item.id));
              }}
            >
              Mark all as read
            </button>
          </div>
          <div className="np-tabs">
            <button type="button" className={filter === "all" ? "on" : ""} onClick={() => setFilter("all")}>
              All
            </button>
            <button type="button" className={filter === "unread" ? "on" : ""} onClick={() => setFilter("unread")}>
              Unread{unreadCount ? ` · ${unreadCount}` : ""}
            </button>
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="np-empty">You are all caught up.</div>
        ) : (
          grouped.map(({ group, items: groupItems }) =>
            groupItems.length === 0 ? null : (
              <div key={group}>
                <div className="np-grp">{group === "new" ? "Today" : "Earlier"}</div>
                {groupItems.map((item) => {
                  const Icon = ICON[item.kind];
                  const isRead = Boolean(read[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`np-item${isRead ? " read" : ""}`}
                      onClick={() => openItem(item)}
                    >
                      <span className={`np-ico t-${TONE[item.kind]}`}>
                        <Icon className="icon" />
                      </span>
                      <span>
                        <b>{item.title}</b>
                        <small>{item.body}</small>
                        {item.action && <span className="np-act">{item.action}</span>}
                        <em>{item.time}</em>
                      </span>
                      <i className="np-dot" />
                    </button>
                  );
                })}
              </div>
            ),
          )
        )}
      </div>
    </div>
  );
}
