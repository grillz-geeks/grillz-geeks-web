"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { UsersThree, Upload } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/platform/badge";
import { useGgToast } from "@/components/platform/gg-toast";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import { payCollaborator } from "@/lib/finance/payouts-actions";
import {
  collaboratorPercentage,
  mockCollaborators,
  type MockCollaboratorPayout,
  type MockOrder,
} from "@/lib/mock/admin";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

/**
 * Orders e payouts vêm de verdade do Supabase quando a Fase 2/3 já
 * rodaram as migrations (getOrders/getPayouts no Server Component da
 * página); o cadastro de colaboradores em si continua fictício
 * (mockCollaborators) até a Fase 4 ligar Company → Collaborator % ao
 * banco de dados.
 */
export function TeamPayoutsTable({
  orders,
  payouts,
}: {
  orders: MockOrder[];
  payouts: Record<string, MockCollaboratorPayout>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { toast, toastNode } = useGgToast();

  function payViaStripe(id: string) {
    startTransition(async () => {
      const result = await payCollaborator(id);
      if (result.ok) {
        toast("Payout marked as paid.");
        router.refresh();
      } else {
        toast("Could not save the payout yet — try again once Supabase is configured.");
      }
    });
  }

  return (
    <>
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
              const collaboratorOrders = orders.filter((o) => o.collaboratorId === collaborator.id);
              const completed = collaboratorOrders.filter(
                (o) => o.stage === "delivered" || o.stage === "archived",
              );
              const owed = completed.reduce(
                (sum, o) => sum + (o.paymentAmount * (o.collaboratorPercentage ?? 0)) / 100,
                0,
              );
              const payout = payouts[collaborator.id] ?? { status: "pending" as const };
              return (
                <tr key={collaborator.id}>
                  <td style={{ fontWeight: 600 }}>{collaborator.name}</td>
                  <td className="muted">{collaboratorOrders.length}</td>
                  <td className="muted">{completed.length}</td>
                  <td className="muted">
                    {collaboratorPercentage(collaborator, "single")}% single · {collaboratorPercentage(collaborator, "recurrent")}% recurrent
                  </td>
                  <td>{formatCurrency(owed)}</td>
                  <td style={{ textAlign: "right" }}>
                    {payout.status === "paid" ? (
                      <Badge tone="done">Paid on {payout.paidAt}</Badge>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        disabled={pending}
                        onClick={() => payViaStripe(collaborator.id)}
                      >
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
      {toastNode}
    </>
  );
}
