import type { ReactNode } from "react";

/**
 * Layout das páginas de login, criar conta e recuperação de senha —
 * segue os tokens do design system do site público (navy/dourado,
 * ver src/app/[locale]/site.css), igual ao resto do site.
 *
 * `logo`: mostra o logo completo "Grillz Geeks" acima do card — só a
 * tela de login usa isso hoje, já que é a porta de entrada da
 * plataforma (ver src/components/site/chrome-gate.tsx) e por isso não
 * tem mais o header/footer do site ao redor pra dar esse contexto.
 */
export function AuthShell({
  title,
  children,
  logo,
}: {
  title?: string;
  children: ReactNode;
  logo?: boolean;
}) {
  return (
    <main
      className={`flex ${logo ? "min-h-screen" : "min-h-[70vh]"} flex-col items-center justify-center bg-(--site-mist) px-6 py-16`}
    >
      {logo && (
        // eslint-disable-next-line @next/next/no-img-element -- logo decorativo pequeno, sem necessidade de otimização do next/image
        <img src="/brand/logo-full.svg" alt="Grillz Geeks" className="mb-8 h-28 w-auto" />
      )}
      <div className="w-full max-w-sm rounded-3xl border border-(--site-border) bg-white p-8 sm:p-10">
        {title && <h1 className="text-2xl font-bold text-(--site-navy)">{title}</h1>}
        <div className={title ? "mt-6" : undefined}>{children}</div>
      </div>
    </main>
  );
}
