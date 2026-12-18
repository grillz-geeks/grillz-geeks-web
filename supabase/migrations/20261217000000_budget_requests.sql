-- Orçamentos recebidos (pedidos enviados pelo site público ou pela Área
-- do cliente) — entram aqui e aparecem na fila "Budget requests" do
-- Dashboard do Admin. Rode isso no SQL Editor do seu projeto Supabase
-- (Dashboard > SQL Editor), depois da migration de profiles/role. Até
-- rodar, a plataforma continua funcionando com o dado de teste fictício
-- — ver src/lib/orders/data.ts.

create function public.is_staff(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role in ('admin', 'employee')
  );
$$;

create table public.budget_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- de onde veio: site público (sem login) ou a Área do cliente (logado).
  source text not null check (source in ('site', 'platform')),
  -- quem enviou, quando logado pela Área do cliente. Fica vazio (null)
  -- quando vem do site público sem login — não criamos conta automática.
  client_id uuid references auth.users (id) on delete set null,
  company_name text,
  contact_name text,
  contact_email text not null,
  segment text not null default 'single' check (segment in ('single', 'recurrent')),
  summary text not null,
  estimated_value numeric,
  -- o lote de projetos do fluxo "New order" (teeth, metal, estilo, notas,
  -- miniatura do desenho etc.) — ver BatchProject em new-order-state.ts.
  design_data jsonb,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected'))
);

alter table public.budget_requests enable row level security;

-- Qualquer pessoa pode enviar um pedido, com ou sem login (site público
-- não tem login nessa etapa).
create policy "budget_requests: qualquer um pode enviar um pedido"
  on public.budget_requests for insert
  to anon, authenticated
  with check (true);

-- Só quem é admin/employee pode ver a fila de orçamentos recebidos.
create policy "budget_requests: equipe vê todos os pedidos"
  on public.budget_requests for select
  using (public.is_staff());
