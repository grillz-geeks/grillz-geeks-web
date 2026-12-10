import { Bell } from "@phosphor-icons/react";
import { RoundIconButton } from "@/components/platform/round-icon-button";
import { SearchPill } from "@/components/platform/search-pill";
import { UserPill } from "@/components/platform/user-pill";

/**
 * Barra superior compartilhada pela Área do cliente e Área
 * administrativa, no visual novo da plataforma.
 */
export function Topbar({
  crumb,
  userName,
  userSubtitle,
}: {
  crumb: string;
  userName: string;
  userSubtitle: string;
}) {
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-(--sidebar-border) bg-(--lav) px-6">
      <div className="font-mono-platform text-xs text-(--navy-ink)/60">
        <span className="mr-1 text-(--gold-d)">+</span>[ {crumb} ]
      </div>
      <div className="flex items-center gap-3">
        <SearchPill placeholder="Search orders, clients…" />
        <RoundIconButton showDot aria-label="Notifications">
          <Bell className="size-4" />
        </RoundIconButton>
        <UserPill name={userName} subtitle={userSubtitle} />
      </div>
    </header>
  );
}
