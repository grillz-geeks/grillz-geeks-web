"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/platform/badge";
import { getMockCollaborator, SEED_PENDING_ACCEPT_IDS, type MockOrder } from "@/lib/mock/admin";
import { assignOrderCollaborator } from "@/lib/orders/orders-actions";
import { seedDesign, type DesignPin } from "@/lib/mock/design-review";
import { seedActivity, type ActivityEntry } from "@/lib/mock/order-activity";
import { measurementProfilesFor } from "@/lib/mock/measurements";
import type { MockClient } from "@/lib/mock/admin";
import { OrderAssignmentCard } from "./order-assignment-card";
import { OrderSplitCard, type SplitPart } from "./order-split-card";
import { OrderBriefCard } from "./order-brief-card";
import { OrderDesignReviewCard } from "./order-design-review-card";
import { OrderBillingCard, seedPayPlan } from "./order-billing-card";
import { OrderMoodboardCard } from "./order-moodboard-card";
import { OrderMeasurementsCard } from "./order-measurements-card";
import { OrderActivityFeedCard } from "./order-activity-feed-card";
import { GgModal } from "@/components/platform/gg-modal";
import { useGgToast } from "@/components/platform/gg-toast";

export type Viewer =
  | { role: "admin"; name: string }
  | { role: "employee"; name: string; collaboratorId: string | null };

const DECLINE_REASONS = ["Over capacity right now", "Not my specialty", "Deadline is too tight", "Other"];

/**
 * Junta todos os cartões do pedido que dependem de estado compartilhado
 * (atribuição, divisão por dentes, aceite, feed de atividade, revisão de
 * design, cobrança) — porte da parte de `renderOrderDetail()` do artefato
 * que fica depois do card "Order details" / "Items". Nada aqui é salvo de
 * verdade ainda (mesma regra do resto da Área administrativa nesta fase).
 */
export function OrderWorkspace({ order, client, viewer }: { order: MockOrder; client: MockClient | null; viewer: Viewer }) {
  const { toast, toastNode } = useGgToast();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const isCollaboratorViewer = viewer.role === "employee";
  const myCollaboratorId = viewer.role === "employee" ? viewer.collaboratorId : null;

  const [assignment, setAssignment] = useState({ collaboratorId: order.collaboratorId, percentage: order.collaboratorPercentage });
  const [parts, setParts] = useState<SplitPart[] | null>(null);
  const [accept, setAccept] = useState<"pending" | "accepted" | null>(() => {
    if (!order.collaboratorId) return null;
    return SEED_PENDING_ACCEPT_IDS.includes(order.id) ? "pending" : "accepted";
  });
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState(DECLINE_REASONS[0]);

  const design = useMemo(() => seedDesign(order), [order]);
  const [activity, setActivity] = useState<ActivityEntry[]>(() => seedActivity(order, design));
  const [payPlan, setPayPlan] = useState(() => seedPayPlan(order));

  function log(type: ActivityEntry["type"], text: string) {
    setActivity((prev) => [...prev, { type, text, actor: viewer.name, date: new Date().toISOString().slice(0, 10), seq: Date.now() }]);
  }

  const isMine = isCollaboratorViewer && myCollaboratorId && assignment.collaboratorId === myCollaboratorId;
  const canUpload = !isCollaboratorViewer || !!isMine;
  const profiles = client ? measurementProfilesFor(client) : [];

  return (
    <>
      <OrderBriefCard
        order={order}
        canConfirmPrice={!isCollaboratorViewer}
        split={
          parts && parts.length
            ? parts.map((p) => ({ collaboratorName: getMockCollaborator(p.collaboratorId)?.name ?? "?", teeth: p.teeth }))
            : null
        }
        myPartTeeth={isCollaboratorViewer && myCollaboratorId ? parts?.find((p) => p.collaboratorId === myCollaboratorId)?.teeth ?? null : null}
        onConfirmPrice={(value) => log("edit", `Budget price confirmed · ${new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(value)}`)}
      />

      <OrderAssignmentCard
        collaboratorId={assignment.collaboratorId}
        collaboratorPercentage={assignment.percentage}
        segment={order.segment}
        disabled={!!parts && parts.length > 0}
        badge={
          assignment.collaboratorId ? (
            <Badge variant="outline" tone={accept === "pending" ? "approve" : "done"}>
              {accept === "pending" ? "Awaiting acceptance" : "Accepted"}
            </Badge>
          ) : null
        }
        onSaved={(collaboratorId, percentage) => {
          const changed = collaboratorId && collaboratorId !== assignment.collaboratorId;
          setAssignment({ collaboratorId, percentage });
          if (changed) {
            setAccept("pending");
            const collaborator = getMockCollaborator(collaboratorId!);
            log("assign", `Assigned to ${collaborator?.name ?? collaboratorId} · waiting for acceptance`);
            toast(`Assigned to ${collaborator?.name ?? ""}. They need to accept it.`);
          }
          // "test-order" é o pedido fictício (sem linha real no banco) — não grava.
          if (order.id === "test-order") return;
          startTransition(async () => {
            const result = await assignOrderCollaborator(order.id, collaboratorId, percentage);
            if (result.ok) router.refresh();
          });
        }}
      />

      {!isCollaboratorViewer ? (
        <OrderSplitCard
          order={order}
          currentCollaboratorId={assignment.collaboratorId}
          parts={parts}
          onSave={(result) => {
            setParts(result);
            setAssignment({ collaboratorId: result[0].collaboratorId, percentage: result[0].percentage });
            setAccept("pending");
            log("assign", `Split by teeth · ${result.map((p) => `${(getMockCollaborator(p.collaboratorId)?.name ?? "?").split(" ")[0]} ${p.teeth}`).join(" · ")}`);
            toast("Split saved. Each designer needs to accept their part.");
          }}
          onClear={() => {
            setParts(null);
            log("assign", "Split removed");
            toast("Split removed.");
          }}
        />
      ) : null}

      {isMine && accept === "pending" ? (
        <div className="accept-banner">
          <p>
            You were assigned this task
            <small>
              {order.project} · due {order.dueDate}
            </small>
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-default"
              onClick={() => {
                setAccept("accepted");
                log("assign", "Accepted the task");
                toast("Task accepted.");
              }}
            >
              Accept task
            </button>
            <button type="button" className="btn btn-outline" onClick={() => setDeclineOpen(true)}>
              Decline
            </button>
          </div>
        </div>
      ) : null}

      {declineOpen ? (
        <GgModal onClose={() => setDeclineOpen(false)}>
          <h3>Decline {order.orderNumber}</h3>
          <p className="text-sm muted">Tell the studio why, so the order can be reassigned.</p>
          <div className="fld">
            <label>Reason</label>
            <select value={declineReason} onChange={(e) => setDeclineReason(e.target.value)}>
              {DECLINE_REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="fld">
            <label>Note (optional)</label>
            <textarea rows={2} />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16, justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-outline" onClick={() => setDeclineOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-default"
              onClick={() => {
                log("assign", `Declined the task · ${declineReason}`);
                setAssignment({ collaboratorId: null, percentage: null });
                setAccept(null);
                setDeclineOpen(false);
                toast("Task declined. The studio was notified.");
              }}
            >
              Decline task
            </button>
          </div>
        </GgModal>
      ) : null}

      {design ? (
        <OrderDesignReviewCard
          design={design}
          who={viewer.name}
          canUpload={canUpload}
          onUpload={(versionId) => {
            log("design", `Design ${versionId} uploaded · Revised after feedback`);
            toast(`Version ${versionId} uploaded. The client will be notified.`);
          }}
          onPin={(pin: DesignPin) => log("comment", `Comment on ${pin.ver}: "${pin.text}"`)}
          onResolve={(pin, resolved) => log("comment", `${resolved ? "Resolved" : "Reopened"} comment #${pin.n} on ${pin.ver}`)}
        />
      ) : null}

      {!isCollaboratorViewer ? (
        <OrderBillingCard
          order={order}
          plan={payPlan}
          onMarkPaid={(key) => setPayPlan((prev) => (prev ? { ...prev, [key]: "paid" } : prev))}
          onLog={(text) => log("pay", text)}
          toast={toast}
        />
      ) : null}

      <OrderMoodboardCard order={order} />

      {!isCollaboratorViewer && client && profiles.length ? (
        <OrderMeasurementsCard
          clientName={client.name}
          profiles={profiles}
          onChange={(id) => {
            const profile = profiles.find((p) => p.id === id);
            log("stage", `Measurements profile set to "${profile?.name ?? id}"`);
          }}
        />
      ) : null}

      <OrderActivityFeedCard activity={activity} />

      {toastNode}
    </>
  );
}
