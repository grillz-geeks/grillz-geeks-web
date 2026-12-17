import { UsersThree } from "@phosphor-icons/react/dist/ssr";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { briefOf } from "@/lib/mock/order-brief";
import { collaboratorCapacity, mockCollaborators, type MockOrder } from "@/lib/mock/admin";

/**
 * "Team workload" — porte literal da seção que o artefato Admin aprovado
 * acrescenta embaixo do quadro de produção (.wl-grid / .wl / .wl-bar /
 * .wl-chip, ver src/app/admin/admin-theme.css). Só aparece pra quem vê o
 * dashboard completo (admin), nunca pro colaborador.
 */
export function TeamWorkloadSection({ orders }: { orders: MockOrder[] }) {
  const openOrders = orders.filter((order) => order.stage !== "delivered" && order.stage !== "archived");

  const team = mockCollaborators
    .map((collaborator) => {
      const teeth = openOrders
        .filter((order) => order.collaboratorId === collaborator.id)
        .reduce((sum, order) => sum + briefOf(order).teeth, 0);
      const capacity = collaboratorCapacity(collaborator);
      return {
        collaborator,
        teeth,
        capacity,
        over: teeth > capacity,
        atLimit: teeth === capacity,
        orderCount: openOrders.filter((order) => order.collaboratorId === collaborator.id).length,
      };
    })
    .sort((a, b) => b.teeth / b.capacity - a.teeth / a.capacity);

  const overCount = team.filter((t) => t.over).length;
  const limitCount = team.filter((t) => t.atLimit).length;

  return (
    <div>
      <div className="sec-head" style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <h2 className="sec-title">Team workload</h2>
        {overCount ? <span className="wl-chip over">{overCount} over capacity</span> : null}
        {limitCount ? <span className="wl-chip limit">{limitCount} at limit</span> : null}
        {!overCount && !limitCount && team.length > 0 ? <span className="wl-chip ok">Everyone has room</span> : null}
      </div>
      {team.length === 0 ? (
        <ListEmptyState icon={UsersThree} title="No collaborators yet." />
      ) : (
      <div className="wl-grid">
        {team.map(({ collaborator, teeth, capacity, over, atLimit, orderCount }) => {
          const pct = Math.min(100, Math.round((teeth / capacity) * 100));
          const className = over ? "wl over" : atLimit ? "wl limit" : "wl";
          const status = over ? `Over capacity · +${teeth - capacity} teeth` : atLimit ? "At limit" : `${capacity - teeth} free teeth`;
          return (
            <div key={collaborator.id} className={className}>
              <h5>{collaborator.name}</h5>
              <small>
                {teeth} / {capacity} teeth · {orderCount} order{orderCount === 1 ? "" : "s"}
              </small>
              <div className="wl-bar">
                <i className={over ? "hi" : ""} style={{ width: `${pct}%` }} />
              </div>
              <small className="wl-st">{status}</small>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
