"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DEFAULT_COLLABORATOR_PERCENTAGE,
  ORDER_STAGES,
  STAGE_SLA_RECURRENT,
  STAGE_SLA_SINGLE,
  TOOTH_PRICING_RECURRENT,
  TOOTH_PRICING_SINGLE,
  mockCollaborators,
  type ToothPricingRow,
} from "@/lib/mock/admin";

const CATEGORIES = ["Basic styles", "Simple customs", "Complex customs"];
const PROCESS_STAGES = ORDER_STAGES.filter(
  (s) => s.value !== "delivered" && s.value !== "archived",
);

function SaveButton() {
  const [saved, setSaved] = useState(false);
  return (
    <Button
      className="mt-2 w-fit"
      onClick={() => {
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
      }}
    >
      {saved ? "Saved ✓" : "Save changes"}
    </Button>
  );
}

function PricingTable({ rows }: { rows: ToothPricingRow[] }) {
  const [prices, setPrices] = useState(rows);

  return (
    <div className="space-y-4">
      {CATEGORIES.map((category) => (
        <Card key={category} className="p-0">
          <div className="border-b px-4 py-3 text-sm font-semibold">{category}</div>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-44">Style</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-36">Price per tooth</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prices
                  .filter((row) => row.category === category)
                  .map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.style}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {row.description}
                      </TableCell>
                      <TableCell>
                        {row.priceMax ? (
                          <span className="text-sm">
                            ${row.price}–${row.priceMax}
                          </span>
                        ) : (
                          <Input
                            type="number"
                            className="w-24 text-center"
                            value={row.price}
                            onChange={(e) =>
                              setPrices((current) =>
                                current.map((r) =>
                                  r.id === row.id
                                    ? { ...r, price: Number(e.target.value) || 0 }
                                    : r,
                                ),
                              )
                            }
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}
      <SaveButton />
    </div>
  );
}

function CollaboratorPercentTab() {
  const [defaultPct, setDefaultPct] = useState(DEFAULT_COLLABORATOR_PERCENTAGE);
  const [overrides, setOverrides] = useState<Record<string, number | null>>(
    Object.fromEntries(mockCollaborators.map((c) => [c.id, c.percentage])),
  );

  return (
    <div className="space-y-4">
      <div className="max-w-xs space-y-1.5">
        <Label>Default percentage (applies unless overridden below)</Label>
        <Input
          type="number"
          value={defaultPct}
          onChange={(e) => setDefaultPct(Number(e.target.value) || 0)}
        />
      </div>
      <Card className="p-0">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Collaborator</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="w-28">% received</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockCollaborators.map((collaborator) => {
                const override = overrides[collaborator.id];
                const effective = override ?? defaultPct;
                return (
                  <TableRow key={collaborator.id}>
                    <TableCell className="font-medium">{collaborator.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {collaborator.email}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        className="w-20 text-center"
                        value={effective}
                        onChange={(e) =>
                          setOverrides((current) => ({
                            ...current,
                            [collaborator.id]: Number(e.target.value) || 0,
                          }))
                        }
                      />
                    </TableCell>
                    <TableCell>
                      {override != null ? (
                        <button
                          type="button"
                          className="text-sm font-medium text-primary"
                          onClick={() =>
                            setOverrides((current) => ({ ...current, [collaborator.id]: null }))
                          }
                        >
                          Reset to default
                        </button>
                      ) : (
                        <span className="text-xs text-muted-foreground">Using default</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <p className="text-xs text-muted-foreground">
        This feeds the Team payouts section in Invoices.
      </p>
      <SaveButton />
    </div>
  );
}

function ProcessTable({ sla }: { sla: Record<string, string> }) {
  const [rows, setRows] = useState(sla);
  return (
    <div className="space-y-4">
      <Card className="p-0">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stage</TableHead>
                <TableHead>SLA</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PROCESS_STAGES.map((stage) => (
                <TableRow key={stage.value}>
                  <TableCell>{stage.label}</TableCell>
                  <TableCell>
                    <Input
                      className="max-w-56"
                      value={rows[stage.value] ?? ""}
                      onChange={(e) =>
                        setRows((current) => ({ ...current, [stage.value]: e.target.value }))
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <SaveButton />
    </div>
  );
}

export function CompanyView() {
  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Company</h1>
        <p className="text-muted-foreground">Pricing and process settings used across the platform.</p>
      </div>

      <Tabs defaultValue="pricing">
        <TabsList>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="process">Process</TabsTrigger>
        </TabsList>

        <TabsContent value="pricing">
          <Tabs defaultValue="single">
            <TabsList className="mb-4">
              <TabsTrigger value="single">Single</TabsTrigger>
              <TabsTrigger value="recurrent">Recurrent</TabsTrigger>
              <TabsTrigger value="collaborators">Collaborator %</TabsTrigger>
            </TabsList>
            <TabsContent value="single">
              <PricingTable rows={TOOTH_PRICING_SINGLE} />
            </TabsContent>
            <TabsContent value="recurrent">
              <PricingTable rows={TOOTH_PRICING_RECURRENT} />
            </TabsContent>
            <TabsContent value="collaborators">
              <CollaboratorPercentTab />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="process">
          <Tabs defaultValue="single">
            <TabsList className="mb-4">
              <TabsTrigger value="single">Single</TabsTrigger>
              <TabsTrigger value="recurrent">Recurrent</TabsTrigger>
            </TabsList>
            <TabsContent value="single">
              <ProcessTable sla={STAGE_SLA_SINGLE} />
            </TabsContent>
            <TabsContent value="recurrent">
              <ProcessTable sla={STAGE_SLA_RECURRENT} />
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
}
