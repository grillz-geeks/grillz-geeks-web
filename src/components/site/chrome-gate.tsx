"use client";

import { usePathname } from "@/i18n/navigation";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

/**
 * Esconde o header/footer do site público só na tela de login — ela é a
 * porta de entrada da plataforma (internal.grillzgeeks.com cai direto
 * nela, ver src/proxy.ts), então não faz sentido ter o menu/rodapé do
 * site institucional em volta dela. O resto do site público continua
 * com o header/footer normalmente.
 */
const BARE_PATHS = ["/login"];

export function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (BARE_PATHS.includes(pathname)) {
    return <>{children}</>;
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
