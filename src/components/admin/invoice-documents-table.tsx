"use client";

import { useState } from "react";
import { CheckCircle, File, Upload } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/platform/badge";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import type { MockInvoiceFiles, MockOrder } from "@/lib/mock/admin";

function FileCell({ name }: { name: string | null }) {
  if (!name) return <span className="muted">—</span>;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <File className="icon muted" />
      {name}
    </span>
  );
}

export function InvoiceDocumentsTable({
  orders,
  invoiceFiles,
}: {
  orders: MockOrder[];
  invoiceFiles: Record<string, MockInvoiceFiles>;
}) {
  const [files, setFiles] = useState(invoiceFiles);

  function uploadInvoice(id: string) {
    setFiles((current) => ({
      ...current,
      [id]: { invoiceFile: `invoice-${id}.pdf`, proofFile: current[id]?.proofFile ?? null },
    }));
  }

  function uploadProof(id: string) {
    setFiles((current) => ({
      ...current,
      [id]: { invoiceFile: current[id]?.invoiceFile ?? null, proofFile: `proof-${id}.pdf` },
    }));
  }

  return (
    <table className="gg-table">
      <thead>
        <tr>
          <th>Order #</th>
          <th>Client</th>
          <th>Invoice</th>
          <th>Proof of payment</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {orders.length === 0 ? (
          <tr>
            <td colSpan={5} style={{ padding: 0 }}>
              <ListEmptyState icon={File} title="No invoice documents yet." />
            </td>
          </tr>
        ) : (
          orders.map((order) => {
          const entry = files[order.id] ?? { invoiceFile: null, proofFile: null };
          let action: React.ReactNode;
          if (!entry.invoiceFile) {
            action = (
              <button type="button" className="btn btn-sm btn-outline" onClick={() => uploadInvoice(order.id)}>
                <Upload className="icon" />
                Upload invoice
              </button>
            );
          } else if (!entry.proofFile) {
            action = (
              <button type="button" className="btn btn-sm btn-outline" onClick={() => uploadProof(order.id)}>
                <Upload className="icon" />
                Upload proof
              </button>
            );
          } else {
            action = (
              <Badge tone="done">
                <CheckCircle className="icon" />
                Paid
              </Badge>
            );
          }

          return (
            <tr key={order.id}>
              <td className="muted">{order.orderNumber}</td>
              <td style={{ fontWeight: 600 }}>{order.client}</td>
              <td>
                <FileCell name={entry.invoiceFile} />
              </td>
              <td>
                <FileCell name={entry.proofFile} />
              </td>
              <td style={{ textAlign: "right" }}>{action}</td>
            </tr>
          );
          })
        )}
      </tbody>
    </table>
  );
}
