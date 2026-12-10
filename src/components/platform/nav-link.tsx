import Link from "next/link";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

type NavLinkProps = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  active: boolean;
};

/**
 * Item de navegação da sidebar — classes literais do artefato
 * (.nav-link / .nav-link.active). O ponto dourado de "ativo" vem do
 * CSS (::after em .nav-link.active), não precisa desenhar aqui.
 */
export function NavLink({ href, label, icon: Icon, active }: NavLinkProps) {
  return (
    <Link href={href} className={cn("nav-link", active && "active")}>
      <Icon className="icon size-4 shrink-0" />
      <span className="nav-label truncate">{label}</span>
    </Link>
  );
}
