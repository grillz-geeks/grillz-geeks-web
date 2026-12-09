import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getUserRole, type UserRole } from "@/lib/auth/role";

/**
 * Pessoa logada + cargo, para usar em qualquer página/layout do servidor
 * dentro de /app ou /admin. Retorna null se ninguém estiver logado OU se
 * o Supabase ainda não estiver configurado — nesse segundo caso o
 * próprio layout já mostra o aviso de "login ainda não disponível", mas
 * páginas renderizam de forma independente no Next.js (ex: durante
 * resolução de metadata), então cada chamada precisa ser segura mesmo
 * sem as variáveis de ambiente.
 */
export async function getCurrentUser(): Promise<{
  id: string;
  email: string;
  role: UserRole;
} | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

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
