-- Fase 4: conta (time/aprovadores), notificações, e configurações da
-- Company (Pricing/Process/Collaborator %) passam a gravar de verdade.
-- Rode isso no SQL Editor do Supabase (Dashboard > SQL Editor), depois
-- de profiles/role, budget_requests, orders e payments. Sem rodar, a
-- plataforma continua com os dados fictícios de sempre.

-- Time/aprovadores da conta do cliente (Account → Team).
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  client_id uuid not null references auth.users (id) on delete cascade,
  email text not null
);

alter table public.team_members enable row level security;

create policy "team_members: cada cliente vê/mexe só no próprio time"
  on public.team_members for all
  using (client_id = auth.uid())
  with check (client_id = auth.uid());

-- Notificações de verdade (painel do sino). recipient_id = null é um
-- aviso geral pra equipe (admin/employee); com recipient_id, é só
-- pra essa pessoa (cliente ou colaborador específico).
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  recipient_id uuid references auth.users (id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null,
  href text,
  read boolean not null default false
);

alter table public.notifications enable row level security;

create policy "notifications: vê as próprias, ou as da equipe se for staff"
  on public.notifications for select
  using (recipient_id = auth.uid() or (recipient_id is null and public.is_staff()));

create policy "notifications: equipe cria notificações"
  on public.notifications for insert
  to authenticated
  with check (public.is_staff());

-- Função em vez de política de UPDATE: só marca como lida, não dá pra
-- reescrever título/corpo de uma notificação de outra pessoa.
create function public.mark_notification_read(notification_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  update public.notifications
  set read = true
  where id = notification_id and recipient_id = auth.uid();
end;
$$;

-- Company → Pricing/Process/Collaborator %: configuração única da
-- empresa (não por pessoa), guardada como pares chave/valor em JSON
-- pra não precisar de uma tabela nova toda vez que a tela mudar de
-- formato. As chaves usadas hoje: "pricing_single", "pricing_recurrent",
-- "process_single", "process_recurrent", "collaborator_percentages".
create table public.company_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.company_settings enable row level security;

create policy "company_settings: equipe lê"
  on public.company_settings for select
  using (public.is_staff());

create policy "company_settings: só admin escreve"
  on public.company_settings for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'))
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
