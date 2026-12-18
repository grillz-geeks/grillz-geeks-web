import { NotificationsPanel } from "@/components/platform/notifications-panel";
import { SearchPill } from "@/components/platform/search-pill";
import { UserPill } from "@/components/platform/user-pill";
import type { MockNotification } from "@/lib/mock/notifications";

/**
 * Barra superior da plataforma (.topbar / .topbar-right, classes
 * literais do artefato aprovado). O "crumb" (breadcrumb) do artefato
 * original existe no HTML mas o CSS final o esconde (display:none) —
 * por isso não é renderizado aqui.
 */
export function Topbar({
  userName,
  userSubtitle,
  notifications,
  accountHref,
}: {
  userName: string;
  userSubtitle: string;
  notifications: (MockNotification & { read?: boolean })[];
  accountHref?: string;
}) {
  return (
    <header className="topbar">
      <div className="topbar-right">
        <SearchPill placeholder="Search orders, clients…" />
        <NotificationsPanel items={notifications} />
        <UserPill name={userName} subtitle={userSubtitle} accountHref={accountHref} />
      </div>
    </header>
  );
}
