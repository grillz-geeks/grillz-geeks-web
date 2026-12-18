"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function saveProfileName(formData: FormData): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: String(formData.get("name") ?? "").trim() })
    .eq("id", user.id);

  revalidatePath("/app/account");
  return { ok: !error };
}

export type TeamMember = { id: string; email: string };

export async function getTeamMembers(): Promise<TeamMember[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select("id, email")
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data;
}

export async function addTeamMember(email: string): Promise<{ ok: boolean; id?: string }> {
  if (!isSupabaseConfigured() || !email.trim()) return { ok: false };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { data, error } = await supabase
    .from("team_members")
    .insert({ client_id: user.id, email: email.trim() })
    .select("id")
    .single();
  revalidatePath("/app/account");
  return { ok: !error, id: data?.id };
}

export async function updateTeamMember(id: string, email: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured() || !email.trim()) return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase.from("team_members").update({ email: email.trim() }).eq("id", id);
  revalidatePath("/app/account");
  return { ok: !error };
}

export async function removeTeamMember(id: string): Promise<{ ok: boolean }> {
  if (!isSupabaseConfigured()) return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase.from("team_members").delete().eq("id", id);
  revalidatePath("/app/account");
  return { ok: !error };
}
