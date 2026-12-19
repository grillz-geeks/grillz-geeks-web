"use server";

/**
 * Envio do "Report a bug" (botão ao lado do sino de notificações, em
 * qualquer perfil — ver src/components/platform/bug-report-button.tsx).
 * Roda no servidor: grava em `public.bug_reports` (só pra gerar o
 * número sequencial do bug, ver
 * supabase/migrations/20261219000000_bug_reports.sql) e manda um
 * e-mail pro time via Resend, com o print anexado.
 *
 * Sem RESEND_API_KEY configurada no .env.local (ou na Vercel), não dá
 * erro — só não manda o e-mail de verdade, igual o resto dos
 * formulários desta plataforma nesta fase.
 */
import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentUser } from "@/lib/auth/current-user";

const BUG_REPORT_EMAIL = "hey@triadesign.com.br";

function nextFallbackNumber(): number {
  // Sem Supabase configurado, usa os últimos dígitos do horário atual
  // como número do bug — só pra ter algo no assunto do e-mail.
  return Number(String(Date.now()).slice(-6));
}

export async function submitBugReport({
  description,
  pageUrl,
  screenshotDataUrl,
}: {
  description: string;
  pageUrl: string;
  screenshotDataUrl: string | null;
}): Promise<{ ok: boolean; number: number }> {
  const user = await getCurrentUser();

  let number = nextFallbackNumber();

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("bug_reports")
      .insert({
        reporter_id: user?.id ?? null,
        reporter_email: user?.email ?? null,
        reporter_role: user?.role ?? null,
        page_url: pageUrl,
        description,
      })
      .select("number")
      .single();

    if (!error && data) {
      number = data.number;
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, number };
  }

  const resend = new Resend(apiKey);
  const attachments = screenshotDataUrl
    ? [
        {
          filename: `bug-${number}.png`,
          content: screenshotDataUrl.split(",")[1] ?? "",
        },
      ]
    : [];

  const { error: sendError } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || "Grillz Geeks <onboarding@resend.dev>",
    to: BUG_REPORT_EMAIL,
    subject: `[GG] [Bug report] #${number}`,
    text: `Reported by: ${user?.email ?? "unknown"} (${user?.role ?? "unknown"})\nPage: ${pageUrl}\n\n${description}`,
    attachments,
  });

  if (sendError) {
    return { ok: false, number };
  }

  if (isSupabaseConfigured() && user) {
    const supabase = await createClient();
    await supabase.from("bug_reports").update({ email_sent: true }).eq("number", number);
  }

  return { ok: true, number };
}
