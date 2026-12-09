"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { collaboratorPercentage, mockCollaborators } from "@/lib/mock/admin";

export function OrderAssignmentCard({
  collaboratorId,
  collaboratorPercentage: initialPercentage,
}: {
  collaboratorId: string | null;
  collaboratorPercentage: number | null;
}) {
  const [selectedId, setSelectedId] = useState(collaboratorId ?? "");
  const [percentage, setPercentage] = useState(initialPercentage?.toString() ?? "");
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSelect(id: string | null) {
    setSelectedId(id ?? "");
    setSaved(false);
    if (id && !percentage) {
      const collaborator = mockCollaborators.find((c) => c.id === id);
      if (collaborator) setPercentage(String(collaboratorPercentage(collaborator)));
    }
  }

  function handleSave() {
    if (selectedId && !percentage) {
      setError(true);
      return;
    }
    setError(false);
    // Dados fictícios — não salva nada de verdade ainda.
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Assignment</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-w-xs space-y-1.5">
          <Label>Collaborator</Label>
          <Select value={selectedId} onValueChange={handleSelect}>
            <SelectTrigger>
              <SelectValue placeholder="— None —" />
            </SelectTrigger>
            <SelectContent>
              {mockCollaborators.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedId && (
          <div className="max-w-40 space-y-1.5">
            <Label>% for collaborator</Label>
            <input
              type="number"
              min={0}
              max={100}
              value={percentage}
              onChange={(e) => {
                setPercentage(e.target.value);
                setSaved(false);
              }}
              className="flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none"
            />
          </div>
        )}

        {error && (
          <p className="text-sm text-destructive">
            Inform the collaborator percentage before saving.
          </p>
        )}

        <Button onClick={handleSave}>{saved ? "Saved ✓" : "Save changes"}</Button>
      </CardContent>
    </Card>
  );
}
