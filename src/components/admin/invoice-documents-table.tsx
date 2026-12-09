"use client";

import { useState } from "react";
import { File, CheckCircle, Upload } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { MockInvoiceFiles, MockOrder } from "@/lib/mock/admin";

function FileCell({ name }: { name: string | null }) {
  if (!name) return <span className="text-muted-foreground">—</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      <File className="size-4 text-muted-foreground" />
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
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order #</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Invoice</TableHead>
          <TableHead>Proof of payment</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => {
          const entry = files[order.id] ?? { invoiceFile: null, proofFile: null };
          let action: React.ReactNode;
          if (!entry.invoiceFile) {
            action = (
              <Button size="sm" variant="outline" onClick={() => uploadInvoice(order.id)}>
                <Upload />
                Upload invoice
              </Button>
            );
          } else if (!entry.proofFile) {
            action = (
              <Button size="sm" variant="outline" onClick={() => uploadProof(order.id)}>
                <Upload />
                Upload invoice
              </Button>
            );
          } else {
            action = (
              <Badge>
                <CheckCircle />
                Paid
              </Badge>
            );
          }

          return (
            <TableRow key={order.id}>
              <TableCell className="text-muted-foreground">{order.orderNumber}</TableCell>
              <TableCell className="font-medium">{order.client}</TableCell>
              <TableCell>
                <FileCell name={entry.invoiceFile} />
              </TableCell>
              <TableCell>
                <FileCell name={entry.proofFile} />
              </TableCell>
              <TableCell className="text-right">{action}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
