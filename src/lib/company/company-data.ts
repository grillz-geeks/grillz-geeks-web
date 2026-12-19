import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_COLLABORATOR_PERCENTAGE_SINGLE,
  DEFAULT_COLLABORATOR_PERCENTAGE_RECURRENT,
  STAGE_SLA_RECURRENT,
  STAGE_SLA_SINGLE,
  TOOTH_PRICING_RECURRENT,
  TOOTH_PRICING_SINGLE,
  mockCollaborators,
  type ToothPricingRow,
} from "@/lib/mock/admin";

export type ProcessStageRow = { id: string; label: string; sla: string; internal?: boolean };
export type CollaboratorPercentages = {
  defaultSingle: number;
  defaultRecurrent: number;
  overridesSingle: Record<string, number | null>;
  overridesRecurrent: Record<string, number | null>;
};

export type CompanySettings = {
  pricingSingle: ToothPricingRow[];
  pricingRecurrent: ToothPricingRow[];
  processSingle: ProcessStageRow[];
  processRecurrent: ProcessStageRow[];
  collaboratorPercentages: CollaboratorPercentages;
};

function mockProcessRows(sla: Record<string, string>, stages: { value: string; label: string }[]): ProcessStageRow[] {
  return stages.map((stage) => ({ id: stage.value, label: stage.label, sla: sla[stage.value] ?? "" }));
}

export function fallbackCompanySettings(stages: { value: string; label: string }[]): CompanySettings {
  return {
    pricingSingle: TOOTH_PRICING_SINGLE,
    pricingRecurrent: TOOTH_PRICING_RECURRENT,
    processSingle: mockProcessRows(STAGE_SLA_SINGLE, stages),
    processRecurrent: mockProcessRows(STAGE_SLA_RECURRENT, stages),
    collaboratorPercentages: {
      defaultSingle: DEFAULT_COLLABORATOR_PERCENTAGE_SINGLE,
      defaultRecurrent: DEFAULT_COLLABORATOR_PERCENTAGE_RECURRENT,
      overridesSingle: Object.fromEntries(mockCollaborators.map((c) => [c.id, c.percentageSingle])),
      overridesRecurrent: Object.fromEntries(mockCollaborators.map((c) => [c.id, c.percentageRecurrent])),
    },
  };
}

/**
 * Configurações reais da Company (Pricing/Process/Collaborator %),
 * guardadas como pares chave/valor em `public.company_settings`. Sem
 * a tabela (ou sem nenhuma chave gravada ainda), cai no dado fictício
 * de sempre — mesmo padrão do resto da plataforma.
 */
export async function getCompanySettings(
  supabase: SupabaseClient,
  stages: { value: string; label: string }[],
): Promise<CompanySettings> {
  const fallback = fallbackCompanySettings(stages);
  const { data, error } = await supabase.from("company_settings").select("key, value");

  if (error || !data || data.length === 0) return fallback;

  const byKey = Object.fromEntries(data.map((row: { key: string; value: unknown }) => [row.key, row.value]));

  return {
    pricingSingle: (byKey.pricing_single as ToothPricingRow[] | undefined) ?? fallback.pricingSingle,
    pricingRecurrent: (byKey.pricing_recurrent as ToothPricingRow[] | undefined) ?? fallback.pricingRecurrent,
    processSingle: (byKey.process_single as ProcessStageRow[] | undefined) ?? fallback.processSingle,
    processRecurrent: (byKey.process_recurrent as ProcessStageRow[] | undefined) ?? fallback.processRecurrent,
    collaboratorPercentages:
      (byKey.collaborator_percentages as CollaboratorPercentages | undefined) ?? fallback.collaboratorPercentages,
  };
}
