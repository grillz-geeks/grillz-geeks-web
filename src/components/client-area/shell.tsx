"use client";

import { CreditCard, Folder, Plus } from "@phosphor-icons/react/dist/ssr";
import { usePathname } from "next/navigation";
import { Mascot } from "@/components/platform/mascot";
import { NavLink } from "@/components/platform/nav-link";
import { PixelEdge } from "@/components/platform/pixel-edge";
import { Topbar } from "@/components/platform/topbar";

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
export function ClientAreaShell({ email, children }: { email: string; children: React.ReactNode }) {
  const pathname = usePathname();
  // Ordena do href mais específico pro mais genérico antes de achar o
  // primeiro que bate — senão "/app/projects" (My projects) sempre
  // ganhava de "/app/projects/new" (New order), já que os dois começam
  // igual e o .find original parava no primeiro item do array.
  const activeItem = [...NAV_ITEMS]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname.startsWith(item.href));
  const name = displayNameFromEmail(email);

  return (
    <div className="client-shell app-shell" data-view="client">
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
        <Topbar userName={name} userSubtitle="Client" />
        <div className="page">{children}</div>
      </main>
    </div>
  );
}
