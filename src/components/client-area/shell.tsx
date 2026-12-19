"use client";

import { CaretLeft, CreditCard, Folder, List, Plus, X } from "@phosphor-icons/react/dist/ssr";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Mascot } from "@/components/platform/mascot";
import { NavLink } from "@/components/platform/nav-link";
import { PixelEdge } from "@/components/platform/pixel-edge";
import { Topbar } from "@/components/platform/topbar";
import { displayNameFromEmail } from "@/lib/display-name";
import type { MockNotification } from "@/lib/mock/notifications";
import {
  getSidebarCollapsed,
  getSidebarCollapsedServerSnapshot,
  setSidebarCollapsed,
  subscribeSidebarCollapsed,
} from "@/lib/sidebar-collapsed";

const NAV_ITEMS = [
  { href: "/app/projects", label: "My projects", icon: Folder },
  { href: "/app/projects/new", label: "New order", icon: Plus },
  { href: "/app/payments", label: "Payments", icon: CreditCard },
];

/**
 * Casca da Área do cliente — markup e classes literais do artefato
 * Client Area aprovado pela Thais (.app-shell / .sidebar / .sidebar-header /
 * .sidebar-nav / .px-edge / .mascot / .main / .page), ver
 * src/app/app/client-theme.css.
 */
export function ClientAreaShell({
  email,
  notifications,
  children,
}: {
  email: string;
  notifications: (MockNotification & { read?: boolean })[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const sbCollapsed = useSyncExternalStore(
    subscribeSidebarCollapsed,
    getSidebarCollapsed,
    getSidebarCollapsedServerSnapshot,
  );
  const [sbWob, setSbWob] = useState(false);

  function toggleCollapsed() {
    setSidebarCollapsed(!sbCollapsed);
    setSbWob(true);
    window.setTimeout(() => setSbWob(false), 850);
  }
  // Ordena do href mais específico pro mais genérico antes de achar o
  // primeiro que bate — senão "/app/projects" (My projects) sempre
  // ganhava de "/app/projects/new" (New order), já que os dois começam
  // igual e o .find original parava no primeiro item do array.
  const activeItem = [...NAV_ITEMS]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname.startsWith(item.href));
  const name = displayNameFromEmail(email);

  return (
    <div
      className={`client-shell app-shell${navOpen ? " nav-open" : ""}${sbCollapsed ? " sb-collapsed" : ""}`}
      data-view="client"
    >
      <button
        type="button"
        className="sidebar-toggle"
        aria-label={navOpen ? "Close menu" : "Open menu"}
        aria-expanded={navOpen}
        onClick={() => setNavOpen((v) => !v)}
      >
        {navOpen ? <X size={22} /> : <List size={22} />}
      </button>
      {navOpen && <div className="sidebar-backdrop" onClick={() => setNavOpen(false)} />}
      <aside className={`sidebar${sbWob ? " sb-wob" : ""}`}>
        <button
          type="button"
          className="sb-toggle"
          aria-label={sbCollapsed ? "Expand menu" : "Collapse menu"}
          aria-expanded={!sbCollapsed}
          onClick={toggleCollapsed}
        >
          <CaretLeft className="icon" />
        </button>
        <div className="sidebar-header">
          {/* eslint-disable-next-line @next/next/no-img-element -- precisa ser um <img class="logo"> de verdade pro CSS literal do artefato (.sidebar-header .logo) bater */}
          <img className="logo" src="/brand/logo-mark.svg" alt="Grillz Geeks" />
          {/* eslint-disable-next-line @next/next/no-img-element -- idem, marca mini só visível com .sb-collapsed */}
          <img className="sb-mini" src="/brand/logo-mark.svg" alt="Grillz Geeks" />
          <div className="sidebar-user-info">
            <p className="sidebar-user-name">{name}</p>
            <p className="sidebar-user-email">{email}</p>
          </div>
        </div>

        <nav className="sidebar-nav" onClick={() => setNavOpen(false)}>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} href={item.href} icon={item.icon} active={item === activeItem} label={item.label} />
          ))}
        </nav>

        <div className="px-edge" data-px data-mode="corner">
          <PixelEdge
            mode="corner"
            cols={11}
            rows={6}
            size={24}
            fill="#0c2266"
            accent="#0c2266"
            seed={14}
            solid={false}
          />
        </div>

        <Mascot />
      </aside>

      <main className="main">
        <Topbar userName={name} userSubtitle="Client" notifications={notifications} accountHref="/app/account" />
        <div className="page">{children}</div>
      </main>
    </div>
  );
}
