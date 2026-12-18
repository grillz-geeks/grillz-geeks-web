"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { CollaboratorPercentages, ProcessStageRow } from "@/lib/company/company-data";
import type { ToothPricingRow } from "@/lib/mock/admin";

/**
 * Grava uma chave de `company_settings` (upsert). Server Action — só
 * admin tem permissão de escrever (ver policy da migration); sem
 * Supabase configurado, não falha, só não persiste.
 */
async function saveSetting(key: string, value: unknown): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase.from("company_settings").upsert({ key, value, updated_at: new Date().toISOString() });
  revalidatePath("/admin/company");
  return { ok: !error };
}

export async function savePricing(segment: "single" | "recurrent", rows: ToothPricingRow[]) {
  return saveSetting(segment === "single" ? "pricing_single" : "pricing_recurrent", rows);
}

export async function saveProcess(segment: "single" | "recurrent", rows: ProcessStageRow[]) {
  return saveSetting(segment === "single" ? "process_single" : "process_recurrent", rows);
}

export async function saveCollaboratorPercentages(value: CollaboratorPercentages) {
  return saveSetting("collaborator_percentages", value);
}
