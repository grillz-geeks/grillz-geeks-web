"use client";

import {
  Buildings,
  ClockCounterClockwise,
  Gauge,
  Receipt,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { usePathname } from "next/navigation";
import { Mascot } from "@/components/platform/mascot";
import { NavLink } from "@/components/platform/nav-link";
import { PixelEdge } from "@/components/platform/pixel-edge";
import { Topbar } from "@/components/platform/topbar";
import type { UserRole } from "@/lib/auth/role";

/**
 * Ainda não temos um campo de "nome" de verdade salvo. Por enquanto,
 * mostramos um nome derivado do email só para a tela não ficar vazia.
 */
function displayNameFromEmail(email: string) {
  const [localPart] = email.split("@");
  if (!localPart) return email;
  return localPart
    .replace(/[._-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}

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
  children,
}: {
  email: string;
  role: UserRole;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const navItems = NAV_ITEMS.filter((item) => (item.roles as readonly string[]).includes(role));
  const activeItem = navItems.find((item) =>
    item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href),
  );
  const name = displayNameFromEmail(email);

  return (
    <div className="admin-shell app-shell" data-view={role === "admin" ? "admin" : "collab"}>
      <aside className="sidebar">
        <div className="sidebar-header">
          {/* eslint-disable-next-line @next/next/no-img-element -- precisa ser um <img class="logo"> de verdade pro CSS literal do artefato (.sidebar-header .logo) bater */}
          <img className="logo" src="/brand/logo-mark.svg" alt="Grillz Geeks" />
          <div className="sidebar-user-info">
            <p className="sidebar-user-name">{name}</p>
            <p className="sidebar-user-email">{email}</p>
          </div>
        </div>

        <nav className="sidebar-nav">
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
        <Topbar userName={name} userSubtitle={role === "admin" ? "Admin" : "Employee"} />
        <div className="page">{children}</div>
      </main>
    </div>
  );
}
