"use client";

import { useRouter } from "next/navigation";

/**
 * Linha de tabela que navega inteira ao clicar (classe literal
 * ".gg-table tr.clickable" do artefato — lá o clique é no <tr> todo,
 * não só num link dentro da célula).
 */
export function ClickableRow({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <tr className="clickable" onClick={() => router.push(href)}>
      {children}
    </tr>
  );
}
