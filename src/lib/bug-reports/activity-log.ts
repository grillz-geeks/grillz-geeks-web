/**
 * Histórico (só na memória do navegador, não salva em lugar nenhum)
 * das últimas ações da pessoa na plataforma — cliques e páginas
 * visitadas. Usado só pra preencher automaticamente a descrição do
 * "Report a bug" (ver bug-report-button.tsx) com "o que a pessoa
 * estava fazendo", pra facilitar o diagnóstico do bug. Reinicia a
 * cada carregamento de página (F5).
 */

const MAX_ENTRIES = 15;
const entries: string[] = [];

function push(entry: string) {
  const time = new Date().toLocaleTimeString("en-US", { hour12: false });
  entries.push(`[${time}] ${entry}`);
  if (entries.length > MAX_ENTRIES) entries.shift();
}

export function logPageView(path: string) {
  push(`Viewed page ${path}`);
}

export function logClick(label: string) {
  push(`Clicked "${label}"`);
}

export function getActivityLog(): string[] {
  return [...entries];
}
