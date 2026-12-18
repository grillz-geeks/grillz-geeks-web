"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUserRole } from "@/lib/auth/role";
import { createClient } from "@/lib/supabase/server";

/**
 * Essas ações rodam no servidor (não no navegador) de propósito: o
 * Supabase desse projeto está bloqueando chamadas de autenticação feitas
 * direto do navegador (erro "Forbidden use of secret API key in
 * browser" mesmo usando a chave pública certa — parece bagunça do lado
 * do Supabase com o novo sistema de chaves). Rodando por aqui no
 * servidor, a chamada não carrega o navegador da pessoa, então não cai
 * nesse bloqueio.
 */

async function siteOrigin() {
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

export async function signIn(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
  });

  if (error) {
    return { error: error.message };
  }

  // client cai em /app/projects; employee e admin caem em /admin
  // (ver "Login e cargos" no CLAUDE.md).
  const role = user ? await getUserRole(supabase, user.id) : "client";
  redirect(role === "client" ? "/app/projects" : "/admin");
}

export async function signUp(formData: FormData) {
  const password = String(formData.get("password"));
  const confirmPassword = String(formData.get("confirmPassword"));

  if (password.length < 8) {
    return { error: "passwordTooShort" as const };
  }

  if (password !== confirmPassword) {
    return { error: "passwordMismatch" as const };
  }

  const supabase = await createClient();
  const origin = await siteOrigin();
  const { error } = await supabase.auth.signUp({
    email: String(formData.get("email")),
    password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm?next=/app/projects`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function requestPasswordReset(formData: FormData) {
  const supabase = await createClient();
  const origin = await siteOrigin();
  // Sempre devolvemos sucesso, mesmo se o email não existir na base,
  // pra não revelar quais emails têm conta cadastrada.
  await supabase.auth.resetPasswordForEmail(String(formData.get("email")), {
    redirectTo: `${origin}/auth/confirm?next=/reset-password`,
  });

  return { success: true };
}

export async function updatePassword(formData: FormData) {
  const newPassword = String(formData.get("newPassword"));
  if (newPassword.length < 8) {
    return { error: "passwordTooShort" as const };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
