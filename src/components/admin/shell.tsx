"use client";

import {
  Buildings,
  ClockCounterClockwise,
  Gauge,
  Receipt,
  UsersThree,
} from "@phosphor-icons/react";
import Image from "next/image";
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
    <div className="platform-shell flex h-screen bg-background text-foreground">
      <aside className="relative flex w-64 shrink-0 flex-col overflow-hidden border-r border-(--sidebar-border) bg-(--sidebar)">
        <div className="flex items-center gap-2 px-5 py-5">
          <Image src="/brand/logo-mark.svg" alt="Grillz Geeks" width={32} height={26} />
          <span className="font-display text-sm text-(--navy-ink)">GRILLZ GEEKS</span>
        </div>

        <p className="px-5 pb-2 font-mono-platform text-[11px] tracking-wide text-(--navy-ink)/40">
          [ menu ]
        </p>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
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

        <div className="h-16 shrink-0 px-3">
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

        <div className="border-t border-(--sidebar-border) p-4">
          <Mascot />
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Topbar
          crumb={activeItem?.label ?? "Dashboard"}
          userName={name}
          userSubtitle={role === "admin" ? "Admin" : "Employee"}
        />
        {children}
      </main>
    </div>
  );
}
