-- Reports de bug enviados pelo botão "Report a bug" da plataforma (ao
-- lado do sino de notificações, em qualquer perfil — ver
-- src/components/platform/bug-report-button.tsx). Rode isso no SQL
-- Editor do seu projeto Supabase (Dashboard > SQL Editor), depois das
-- migrations anteriores. Só serve pra gerar o número sequencial do bug
-- (#1, #2, #3...) que vai no assunto do e-mail — a plataforma não tem
-- nenhuma tela pra ver esses reports, eles só chegam por e-mail (ver
-- src/lib/bug-reports/actions.ts). Até rodar, ou sem o Supabase
-- configurado, o número do bug usa um fallback (hora atual) — ver o
-- mesmo arquivo.

create sequence if not exists public.bug_reports_number_seq start 1;

create table public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  number integer not null unique default nextval('public.bug_reports_number_seq'),
  reporter_id uuid references auth.users (id) on delete set null,
  reporter_email text,
  reporter_role text,
  page_url text,
  description text not null,
  email_sent boolean not null default false
);

alter table public.bug_reports enable row level security;

-- Qualquer pessoa logada na plataforma (client/employee/admin) pode
-- enviar um report.
create policy "bug_reports: quem está logado pode reportar"
  on public.bug_reports for insert
  to authenticated
  with check (auth.uid() = reporter_id);

-- Só quem é admin/employee pode ver os reports (não tem tela pra isso
-- ainda, mas deixa pronto igual o resto das tabelas da plataforma).
create policy "bug_reports: equipe vê todos os reports"
  on public.bug_reports for select
  using (public.is_staff());
