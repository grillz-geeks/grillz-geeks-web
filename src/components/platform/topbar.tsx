import { Bell } from "@phosphor-icons/react/dist/ssr";
import { RoundIconButton } from "@/components/platform/round-icon-button";
import { SearchPill } from "@/components/platform/search-pill";
import { UserPill } from "@/components/platform/user-pill";

/**
 * Barra superior da plataforma (.topbar / .topbar-right, classes
 * literais do artefato aprovado). O "crumb" (breadcrumb) do artefato
 * original existe no HTML mas o CSS final o esconde (display:none) —
 * por isso não é renderizado aqui.
 */
export function Topbar({
  userName,
  userSubtitle,
}: {
  userName: string;
  userSubtitle: string;
}) {
  return (
    <header className="topbar">
      <div className="topbar-right">
        <SearchPill placeholder="Search orders, clients…" />
        <RoundIconButton showDot aria-label="Notifications">
          <Bell className="icon" />
        </RoundIconButton>
        <UserPill name={userName} subtitle={userSubtitle} />
      </div>
    </header>
  );
}
