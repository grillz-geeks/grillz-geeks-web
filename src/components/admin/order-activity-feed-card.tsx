"use client";

import { useState } from "react";
import { ArrowsClockwise, ChatCircle, Clock, Image as ImageIcon, Receipt, Users } from "@phosphor-icons/react/dist/ssr";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { ACTIVITY_FILTERS, matchesActivityFilter, type ActivityEntry, type ActivityType } from "@/lib/mock/order-activity";

const ICON_BY_TYPE: Record<ActivityType, typeof ArrowsClockwise> = {
  stage: ArrowsClockwise,
  design: ImageIcon,
  comment: ChatCircle,
  pay: Receipt,
  assign: Users,
  edit: ArrowsClockwise,
};

/**
 * Linha do tempo de atividade do pedido — substitui o card "Timeline"
 * simples pelo feed filtrável do artefato (.feed-chips / .feed / .feed-item,
 * ver admin-theme.css).
 */
export function OrderActivityFeedCard({ activity }: { activity: ActivityEntry[] }) {
  const [filter, setFilter] = useState("all");
  const sorted = [...activity].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.seq - a.seq));
  const visible = sorted.filter((e) => matchesActivityFilter(e, filter));

  return (
    <div className="card" id="x-feed">
      <div className="card-header">
        <p className="card-title">Activity timeline</p>
        <p className="card-description">Every stage, file, comment and payment on this order.</p>
      </div>

      <div className="feed-chips">
        {ACTIVITY_FILTERS.map((f) => (
          <button key={f.value} type="button" className={filter === f.value ? "on" : ""} onClick={() => setFilter(f.value)}>
            {f.label}
          </button>
        ))}
      </div>

      {visible.length ? (
        <ul className="feed">
          {visible.map((entry, i) => {
            const Icon = ICON_BY_TYPE[entry.type];
            return (
              <li key={i} className="feed-item">
                <span className={`feed-ico f-${entry.type}`}>
                  <Icon className="icon" />
                </span>
                <div>
                  <p className="feed-t">{entry.text}</p>
                  <p className="feed-m">
                    {entry.actor ? `${entry.actor} · ` : ""}
                    {entry.date}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <ListEmptyState icon={Clock} title="Nothing here yet." />
      )}
    </div>
  );
}
