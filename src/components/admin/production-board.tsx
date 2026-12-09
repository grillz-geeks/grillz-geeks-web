"use client";

import { CalendarBlank, DotsThree, Package } from "@phosphor-icons/react";
import Link from "next/link";
import { OrderPaymentStatusBadge } from "@/components/admin/order-payment-status-badge";
import { PriorityBadge } from "@/components/admin/priority-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ORDER_STAGES, type MockOrder, type OrderSegment, type OrderStage } from "@/lib/mock/admin";
import { cn } from "@/lib/utils";

const DOT_CLASS_BY_STAGE: Record<OrderStage, string> = {
  newRequest: "bg-border",
  inDesign: "bg-primary/50",
  awaitingApproval: "bg-primary/75",
  needsRevision: "bg-destructive",
  delivered: "bg-primary",
  archived: "bg-muted-foreground",
};

const BOARD_STAGES = ORDER_STAGES.filter(
  (stage) => stage.value !== "delivered" && stage.value !== "archived",
);

export function ProductionBoard({
  title,
  segment,
  orders,
}: {
  title: string;
  segment: OrderSegment;
  orders: MockOrder[];
}) {
  const segmentOrders = orders.filter((order) => order.segment === segment);
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">{title}</h3>
      <div className="grid grid-cols-1 gap-4 rounded-lg bg-muted/40 p-4 sm:grid-cols-2 lg:grid-cols-4">
      {BOARD_STAGES.map((stage) => {
        const stageOrders = segmentOrders.filter((order) => order.stage === stage.value);
        return (
          <div key={stage.value} className="space-y-3">
            <div className="flex items-center gap-2">
              <span className={cn("size-2 rounded-full", DOT_CLASS_BY_STAGE[stage.value])} />
              <p className="text-sm font-medium">{stage.label}</p>
              <Badge variant="secondary" className="rounded-full">
                {stageOrders.length}
              </Badge>
            </div>

            <div className="space-y-3">
              {stageOrders.map((order) => (
                <Link key={order.id} href={`/admin/production/${order.id}`}>
                  <Card className="p-0 transition-colors hover:bg-muted/50">
                    <CardContent className="space-y-2 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium">{order.orderNumber}</span>
                        <DotsThree className="size-4 text-muted-foreground" />
                      </div>
                      <p className="truncate text-sm">{order.client}</p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <CalendarBlank className="size-3.5" />
                          {order.dueDate}
                        </span>
                        <PriorityBadge priority={order.priority} />
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t pt-2">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Package className="size-3.5" />
                          {order.items.length} items
                        </span>
                        <OrderPaymentStatusBadge status={order.paymentStatus} />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
              {stageOrders.length === 0 && (
                <p className="text-xs text-muted-foreground">No orders here.</p>
              )}
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}
