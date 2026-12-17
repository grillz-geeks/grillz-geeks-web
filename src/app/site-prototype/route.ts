import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

/**
 * Serve o protótipo site/index.html (fora da pasta public/ pra não
 * duplicar o arquivo de 41MB no bundle) por HTTP, já que abrir o arquivo
 * direto do computador (file://) quebra o JS que depende de fetch/módulos.
 * Rota temporária só pra conferência visual — não faz parte do produto.
 */
export async function GET() {
  const filePath = path.join(process.cwd(), "site", "index.html");
  const html = await readFile(filePath, "utf-8");
  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
