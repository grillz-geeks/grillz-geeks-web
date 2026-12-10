"use client";

import { useState } from "react";
import { ArrowRight, Check, CaretDown, PencilSimple, X } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToneBadge } from "@/components/platform/tone-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { MockBudgetRequest } from "@/lib/mock/admin";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value);
}

function RequestRow({
  request,
  onDecide,
}: {
  request: MockBudgetRequest;
  onDecide: (id: string, status: "approved" | "rejected") => void;
}) {
  const statusBadge =
    request.status === "approved" ? (
      <ToneBadge tone="done">Sent to client</ToneBadge>
    ) : request.status === "rejected" ? (
      <ToneBadge tone="late">Rejected</ToneBadge>
    ) : null;

  return (
    <div className="flex flex-1 flex-wrap items-start justify-between gap-2 rounded-2xl border border-(--sidebar-border) bg-(--lav)/40 p-3">
      <div className="min-w-0 space-y-1.5">
        <div>
          <p className="text-sm font-medium">{request.client}</p>
          <p className="text-xs text-muted-foreground">{request.summary}</p>
        </div>
        <Badge variant="outline">{request.source === "site" ? "Website" : "Manual"}</Badge>
      </div>
      <div className="shrink-0 space-y-2 text-right">
        <div>
          <p className="text-sm font-medium">{formatCurrency(request.value)}</p>
          <p className="text-xs text-muted-foreground">{request.receivedAt}</p>
        </div>
        {statusBadge ?? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button type="button" className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Actions
                  <CaretDown className="size-3.5" />
                </button>
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onDecide(request.id, "approved")}>
                <Check />
                Approve &amp; send
              </DropdownMenuItem>
              <DropdownMenuItem>
                <PencilSimple />
                Review
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDecide(request.id, "rejected")}>
                <X />
                Reject
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}

export function BudgetRequestsCard({ requests }: { requests: MockBudgetRequest[] }) {
  const [items, setItems] = useState(requests);
  const [open, setOpen] = useState(false);

  function decide(id: string, status: "approved" | "rejected") {
    setItems((current) => current.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  const visible = items.slice(0, 3);

  return (
    <>
      <Card className="flex-1 p-0">
        <CardHeader className="flex-row items-center gap-2 space-y-0 pt-4">
          <CardTitle className="text-base">Budget requests</CardTitle>
          <Badge variant="secondary" className="rounded-full">
            {items.length}
          </Badge>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-2.5 pb-4">
          {visible.map((request) => (
            <RequestRow key={request.id} request={request} onDecide={decide} />
          ))}
          {items.length > 3 && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex w-fit items-center gap-1 text-sm font-medium text-primary"
            >
              See all
              <ArrowRight className="size-3.5" />
            </button>
          )}
        </CardContent>
      </Card>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="flex flex-col gap-3 overflow-y-auto p-6">
          <SheetHeader className="p-0">
            <SheetTitle>All budget requests</SheetTitle>
          </SheetHeader>
          {items.map((request) => (
            <RequestRow key={request.id} request={request} onDecide={decide} />
          ))}
        </SheetContent>
      </Sheet>
    </>
  );
}
