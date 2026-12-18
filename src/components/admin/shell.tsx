"use client";

import {
  Buildings,
  CaretLeft,
  ClockCounterClockwise,
  Gauge,
  List,
  Receipt,
  UsersThree,
  X,
} from "@phosphor-icons/react/dist/ssr";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Mascot } from "@/components/platform/mascot";
import { NavLink } from "@/components/platform/nav-link";
import { PixelEdge } from "@/components/platform/pixel-edge";
import { Topbar } from "@/components/platform/topbar";
import type { UserRole } from "@/lib/auth/role";
import { displayNameFromEmail } from "@/lib/display-name";
import type { MockNotification } from "@/lib/mock/notifications";
import {
  getSidebarCollapsed,
  getSidebarCollapsedServerSnapshot,
  setSidebarCollapsed,
  subscribeSidebarCollapsed,
} from "@/lib/sidebar-collapsed";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: Gauge, roles: ["admin", "employee"] },
  { href: "/admin/clients", label: "Clients", icon: UsersThree, roles: ["admin"] },
  { href: "/admin/projects", label: "Project history", icon: ClockCounterClockwise, roles: ["admin"] },
  { href: "/admin/finance", label: "Invoices", icon: Receipt, roles: ["admin", "employee"] },
  { href: "/admin/company", label: "Company", icon: Buildings, roles: ["admin"] },
] as const;

/**
 * Casca da Área administrativa — markup e classes literais do artefato
 * Admin aprovado pela Thais (.app-shell / .sidebar / .sidebar-header /
 * .sidebar-nav / .px-edge / .mascot / .main / .page), ver
 * src/app/admin/admin-theme.css. O artefato original tem um seletor
 * de "viewing as" (pra testar os 3 perfis sem precisar logar de
 * verdade) que não existe aqui porque já temos login real.
 */
export function AdminShell({
  email,
  role,
  notifications,
  children,
}: {
  email: string;
  role: UserRole;
  notifications: (MockNotification & { read?: boolean })[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const navItems = NAV_ITEMS.filter((item) => (item.roles as readonly string[]).includes(role));
  const activeItem = navItems.find((item) =>
    item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href),
  );
  const name = displayNameFromEmail(email);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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

  return (
    <div
      className={`admin-shell app-shell${mobileNavOpen ? " mobile-nav-open" : ""}${sbCollapsed ? " sb-collapsed" : ""}`}
      data-view={role === "admin" ? "admin" : "collab"}
    >
      <button
        type="button"
        className="mobile-nav-toggle"
        aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
        aria-expanded={mobileNavOpen}
        onClick={() => setMobileNavOpen((v) => !v)}
      >
        {mobileNavOpen ? <X className="icon" /> : <List className="icon" />}
      </button>
      <div
        className="mobile-nav-backdrop"
        hidden={!mobileNavOpen}
        onClick={() => setMobileNavOpen(false)}
      />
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

        {/* Fecha a gaveta de navegação (mobile) ao clicar em qualquer link — evento
            direto, não precisa de efeito nem ref pra sincronizar com a rota. */}
        <nav className="sidebar-nav" onClick={() => setMobileNavOpen(false)}>
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              active={item === activeItem}
              label={item.href === "/admin/finance" && role === "employee" ? "My payouts" : item.label}
            />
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
        <Topbar
          userName={name}
          userSubtitle={role === "admin" ? "Admin" : "Employee"}
          notifications={notifications}
        />
        <div className="page">{children}</div>
      </main>
    </div>
  );
}
