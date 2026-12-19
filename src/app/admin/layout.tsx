import type { Metadata } from "next";
import { redirect } from "next/navigation";
import "./admin-theme.css";
import { AdminShell } from "@/components/admin/shell";
import { GoogleTranslateLoader } from "@/components/client-area/google-translate-loader";
import { PlatformNotConfiguredNotice } from "@/components/client-area/not-configured-notice";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getNotifications } from "@/lib/notifications/notifications-data";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Título fixo da aba do navegador em toda a Área administrativa.
 * `template` sem "%s" ignora o `title` de cada page.tsx (ex:
 * "Dashboard", "Clients") e deixa sempre "Grillz Geeks - Internal
 * platform" na aba.
 */
export const metadata: Metadata = {
  title: { template: "Grillz Geeks - Internal platform", default: "Grillz Geeks - Internal platform" },
};

/**
 * Layout da Área administrativa. Exige login e cargo `admin` ou
 * `employee` (ver src/lib/auth/role.ts — sem a tabela `profiles`
 * ainda, todo mundo logado entra como admin, visão completa).
 *
 * Assim como /app, fica fora do sistema de idioma do site público
 * (next-intl): texto sempre em inglês, com o Google Tradutor
 * disponível para outros idiomas.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8">
        <PlatformNotConfiguredNotice />
      </main>
    );
  }

  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (currentUser.role === "client") {
    redirect("/app/projects");
  }

  const notifications = await getNotifications(await createClient(), "staff");

  return (
    <>
      <GoogleTranslateLoader />
      <AdminShell email={currentUser.email} role={currentUser.role} notifications={notifications}>
        {children}
      </AdminShell>
    </>
  );
}
