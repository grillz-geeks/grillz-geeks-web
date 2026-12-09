"use client";

import { useState } from "react";
import { Upload } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Collaborator</TableHead>
          <TableHead>Orders</TableHead>
          <TableHead>Completed</TableHead>
          <TableHead>%</TableHead>
          <TableHead>Owed</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {mockCollaborators.map((collaborator) => {
          const orders = ordersForCollaborator(collaborator.id);
          const completed = orders.filter(
            (o) => o.stage === "delivered" || o.stage === "archived",
          );
          const payout = payouts[collaborator.id] ?? { status: "pending" };
          return (
            <TableRow key={collaborator.id}>
              <TableCell className="font-medium">{collaborator.name}</TableCell>
              <TableCell className="text-muted-foreground">{orders.length}</TableCell>
              <TableCell className="text-muted-foreground">{completed.length}</TableCell>
              <TableCell className="text-muted-foreground">
                {collaboratorPercentage(collaborator)}%
              </TableCell>
              <TableCell>{formatCurrency(collaboratorOwedAmount(collaborator.id))}</TableCell>
              <TableCell className="text-right">
                {payout.status === "paid" ? (
                  <Badge>Paid on {payout.paidAt}</Badge>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => payViaStripe(collaborator.id)}>
                    <Upload />
                    Pay via Stripe
                  </Button>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
