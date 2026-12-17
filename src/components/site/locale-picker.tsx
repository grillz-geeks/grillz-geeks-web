"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/**
 * Troca entre inglês e português do site público (next-intl, /pt na URL).
 * Diferente do seletor de idioma da plataforma logada, que usa o widget
 * do Google Tradutor (ver src/lib/google-translate.ts).
 */
export function LocalePicker() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function switchTo(next: string) {
    router.replace(pathname, { locale: next });
  }

  return (
    <div className="flex items-center gap-1 text-sm font-semibold text-white/80">
      {routing.locales.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => switchTo(code)}
          className={
            code === locale
              ? "rounded-full border border-white/40 px-2 py-1 text-white"
              : "px-2 py-1 text-white/60 hover:text-white"
          }
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
