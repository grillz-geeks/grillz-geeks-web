import Link from "next/link";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

type NavLinkProps = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  active: boolean;
};

/** Item de navegação da sidebar, com ponto dourado quando ativo. */
export function NavLink({ href, label, icon: Icon, active }: NavLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "relative flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-(--navy) text-white"
          : "text-(--navy-ink)/70 hover:bg-(--lav-2) hover:text-(--navy-ink)",
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{label}</span>
      {active ? <span className="nav-active-dot ml-auto size-1.5 shrink-0 rounded-full" /> : null}
    </Link>
  );
}
