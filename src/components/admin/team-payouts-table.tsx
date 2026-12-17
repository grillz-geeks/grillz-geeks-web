"use client";

import { useState } from "react";
import { UsersThree, Upload } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/platform/badge";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import {
  collaboratorOwedAmount,
  collaboratorPercentage,
  mockCollaboratorPayouts,
  mockCollaborators,
  ordersForCollaborator,
  type MockCollaboratorPayout,
} from "@/lib/mock/admin";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

export function TeamPayoutsTable() {
  const [payouts, setPayouts] = useState<Record<string, MockCollaboratorPayout>>(
    mockCollaboratorPayouts,
  );

  function payViaStripe(id: string) {
    setPayouts((current) => ({
      ...current,
      [id]: { status: "paid", paidAt: new Date().toISOString().slice(0, 10) },
    }));
  }

  return (
    <table className="gg-table">
      <thead>
        <tr>
          <th>Employee</th>
          <th>Orders</th>
          <th>Completed</th>
          <th>%</th>
          <th>Owed</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {mockCollaborators.length === 0 ? (
          <tr>
            <td colSpan={6} style={{ padding: 0 }}>
              <ListEmptyState icon={UsersThree} title="No collaborators yet." />
            </td>
          </tr>
        ) : (
          mockCollaborators.map((collaborator) => {
            const orders = ordersForCollaborator(collaborator.id);
            const completed = orders.filter(
              (o) => o.stage === "delivered" || o.stage === "archived",
            );
            const payout = payouts[collaborator.id] ?? { status: "pending" };
            return (
              <tr key={collaborator.id}>
                <td style={{ fontWeight: 600 }}>{collaborator.name}</td>
                <td className="muted">{orders.length}</td>
                <td className="muted">{completed.length}</td>
                <td className="muted">
                  {collaboratorPercentage(collaborator, "single")}% single · {collaboratorPercentage(collaborator, "recurrent")}% recurrent
                </td>
                <td>{formatCurrency(collaboratorOwedAmount(collaborator.id))}</td>
                <td style={{ textAlign: "right" }}>
                  {payout.status === "paid" ? (
                    <Badge tone="done">Paid on {payout.paidAt}</Badge>
                  ) : (
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => payViaStripe(collaborator.id)}>
                      <Upload className="icon" />
                      Pay via Stripe
                    </button>
                  )}
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}
