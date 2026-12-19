"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type Result = { ok: boolean; error?: "invalid" | "unavailable" | "upload" };

const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const values = (form: FormData, key: string) => form.getAll(key).map(String).slice(0, 30);
const emailValid = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;

export async function submitContactProposal(form: FormData): Promise<Result> {
  const name = value(form, "name").slice(0, 160);
  const email = value(form, "email");
  if (!name || !emailValid(email) || form.get("agreement") !== "on") return { ok: false, error: "invalid" };
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };

  const files = form.getAll("orderList").filter((entry): entry is File => entry instanceof File && entry.size > 0);
  if (files.length > 3 || files.some((file) => file.size > 180_000 || !["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(file.type))) {
    return { ok: false, error: "upload" };
  }
  const attachments = await Promise.all(files.map(async (file) => ({
    name: file.name.slice(0, 120),
    type: file.type,
    data: Buffer.from(await file.arrayBuffer()).toString("base64"),
  })));

  const supabase = await createClient();
  const { error } = await supabase.from("budget_requests").insert({
    source: "site",
    contact_name: name,
    contact_email: email,
    company_name: value(form, "company").slice(0, 160) || null,
    segment: value(form, "about") === "wholesale" ? "recurrent" : "single",
    summary: `Contact proposal: ${value(form, "about").slice(0, 60) || "general"}`,
    status: "pending",
    design_data: {
      kind: "contact_proposal",
      whatsapp: value(form, "whatsapp").slice(0, 80),
      website: value(form, "website").slice(0, 300),
      teeth: values(form, "teeth"), frequency: values(form, "frequency"),
      deliverables: values(form, "deliverables"), styles: values(form, "styles"),
      capture: values(form, "capture"), designToday: values(form, "designToday"),
      message: value(form, "message").slice(0, 1200), attachments,
    },
  });
  return error ? { ok: false, error: "unavailable" } : { ok: true };
}

export async function submitPublicDesign(input: {
  name: string; email: string; notes: string; audience: "consumer" | "business";
  selector: Record<string, unknown>;
}): Promise<Result> {
  const name = input.name.trim().slice(0, 160);
  const email = input.email.trim();
  if (!name || !emailValid(email) || JSON.stringify(input).length > 250_000) return { ok: false, error: "invalid" };
  if (!isSupabaseConfigured()) return { ok: false, error: "unavailable" };
  const supabase = await createClient();
  const { error } = await supabase.from("budget_requests").insert({
    source: "site", contact_name: name, contact_email: email,
    segment: "single", status: "pending", summary: `Public design: ${input.audience}`,
    design_data: { kind: "public_design", audience: input.audience, notes: input.notes.slice(0, 1200), selector: input.selector },
  });
  return error ? { ok: false, error: "unavailable" } : { ok: true };
}
