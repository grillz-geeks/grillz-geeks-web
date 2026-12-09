import { createClient } from "@/lib/supabase/server";
import { getUserRole, type UserRole } from "@/lib/auth/role";

/**
 * Pessoa logada + cargo, para usar em qualquer página/layout do servidor
 * dentro de /app ou /admin. Assume que isSupabaseConfigured() já foi
 * conferido antes (ver layouts) e retorna null se ninguém estiver logado.
 */
export async function getCurrentUser(): Promise<{
  id: string;
  email: string;
  role: UserRole;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const role = await getUserRole(supabase, user.id);

  return { id: user.id, email: user.email ?? "", role };
}
