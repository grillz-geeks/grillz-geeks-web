import type { ReactNode } from "react";

/**
 * Layout das páginas de login, criar conta e recuperação de senha —
 * segue os tokens do design system do site público (navy/dourado,
 * ver src/app/[locale]/site.css), igual ao resto do site.
 */
export function AuthShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-(--site-mist) px-6 py-16">
      <div className="w-full max-w-sm rounded-3xl border border-(--site-border) bg-white p-8 sm:p-10">
        <h1 className="text-2xl font-bold text-(--site-navy)">{title}</h1>
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
