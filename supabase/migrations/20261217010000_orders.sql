-- Pedidos de produção de verdade (quadro "Production" do Dashboard do
-- Admin e /admin/production/[id]). Rode isso no SQL Editor do seu
-- projeto Supabase (Dashboard > SQL Editor), depois das migrations de
-- profiles/role e budget_requests. Até rodar, a plataforma continua
-- funcionando com o pedido de teste fictício — ver src/lib/mock/admin.ts
-- e src/lib/orders/orders-data.ts.
--
-- Importante sobre `collaborator_id`: ainda não existe um cadastro real
-- de colaboradores ligado a contas do Supabase (isso é Company →
-- Collaborator %, que continua só visual nesta fase — ver CLAUDE.md).
-- Por isso esse campo guarda o id do colaborador fictício (texto livre,
-- não uma referência a auth.users) até essa parte ser migrada também.
-- Pelo mesmo motivo, a regra "employee só vê os próprios pedidos" (ver
-- CLAUDE.md) continua sendo aplicada no código da aplicação (como já
-- era com o mock), não dá pra fazer via RLS ainda sem esse vínculo.

create sequence if not exists public.orders_order_number_seq start 1;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  order_number text not null unique default (
    'GG-' || to_char(now(), 'YYYY') || '-' ||
    lpad(nextval('public.orders_order_number_seq')::text, 4, '0')
  ),
  budget_request_id uuid references public.budget_requests (id) on delete set null,
  client_id uuid references auth.users (id) on delete set null,
  client_name text not null,
  project text not null,
  stage text not null default 'newRequest'
    check (stage in ('newRequest', 'inDesign', 'awaitingApproval', 'needsRevision', 'delivered', 'archived')),
  priority text not null default 'normal' check (priority in ('urgent', 'normal')),
  payment_status text not null default 'pending' check (payment_status in ('paid', 'pending', 'overdue')),
  payment_amount numeric not null default 0,
  received_at date not null default current_date,
  due_date date,
  segment text not null default 'single' check (segment in ('single', 'recurrent')),
  collaborator_id text,
  collaborator_percentage numeric,
  client_note text,
  items jsonb not null default '[]'::jsonb,
  timeline jsonb not null default '[]'::jsonb
);

alter table public.orders enable row level security;

create policy "orders: equipe vê todos, cliente vê os próprios"
  on public.orders for select
  using (public.is_staff() or client_id = auth.uid());

create policy "orders: equipe cria pedidos"
  on public.orders for insert
  to authenticated
  with check (public.is_staff());

create policy "orders: equipe atualiza pedidos"
  on public.orders for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());
