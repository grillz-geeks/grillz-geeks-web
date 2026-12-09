import type { SupabaseClient } from "@supabase/supabase-js";

export type UserRole = "client" | "employee" | "admin";

/**
 * Descobre o cargo da pessoa logada, lendo a tabela `profiles`
 * (ver supabase/migrations/20261210000000_profiles_role.sql).
 *
 * Enquanto essa tabela não existir no projeto Supabase (migration
 * ainda não rodada), a consulta falha e caímos em "admin" — ou seja,
 * qualquer pessoa logada continua com acesso completo, igual ao
 * comportamento desta plataforma antes de cargos existirem. Isso é
 * proposital: não queremos travar o acesso de ninguém por causa de
 * uma migration que ainda não rodou.
 */
export async function getUserRole(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserRole> {
  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return "admin";
  }

  return data.role as UserRole;
}
