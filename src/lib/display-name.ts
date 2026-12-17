/**
 * Ainda não temos um campo de "nome" de verdade salvo. Por enquanto,
 * derivamos um nome a partir do email só para as telas não ficarem
 * vazias (sidebar, topbar, "Hey, {nome}" das páginas iniciais).
 */
export function displayNameFromEmail(email: string) {
  const [localPart] = email.split("@");
  if (!localPart) return email;
  return localPart
    .replace(/[._-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}
