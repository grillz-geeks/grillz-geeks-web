-- Pagamentos reais (Fase 3): o botão "Pay" da Área do cliente
-- (/app/payments) e "Pay via Stripe" dos Team payouts no Admin
-- (/admin/finance) passam a gravar de verdade — ainda sem o Stripe/
-- Mercado Pago de verdade (isso é uma fase futura, ver CLAUDE.md), só
-- o resultado da simulação ("isso foi pago") deixa de sumir ao recarregar
-- a página. Rode isso no SQL Editor do Supabase (Dashboard > SQL
-- Editor), depois de profiles/role, budget_requests e orders. Sem
-- rodar, a plataforma continua com os dados fictícios de pagamento
-- (mockOrders / mockCollaboratorPayouts).
--
-- Não existe uma tabela "invoices" separada: uma fatura, neste projeto,
-- é só um pedido (`orders`) com payment_amount > 0 — já é assim no
-- dado fictício (ver billableOrders() em src/lib/mock/admin.ts), então
-- seguimos a mesma ideia em vez de duplicar o conceito.

alter table public.orders add column if not exists paid_at date;

-- Função em vez de uma política de UPDATE aberta pro cliente: assim o
-- cliente só consegue marcar o PRÓPRIO pedido como pago (via esta
-- função), sem poder alterar nenhum outro campo do pedido direto pela
-- API do Supabase.
create function public.mark_order_paid(order_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  update public.orders
  set payment_status = 'paid', paid_at = current_date
  where id = order_id
    and (public.is_staff() or client_id = auth.uid());
end;
$$;

-- Pagamento de colaborador ("Team payouts"): como ainda não existe um
-- cadastro real de colaboradores ligado a contas do Supabase (isso é
-- Fase 4, Company → Collaborator %), a chave aqui é o id fictício do
-- colaborador (texto livre), igual já é feito em orders.collaborator_id.
create table public.payouts (
  collaborator_id text primary key,
  status text not null default 'pending' check (status in ('pending', 'paid')),
  paid_at date,
  updated_at timestamptz not null default now()
);

alter table public.payouts enable row level security;

create policy "payouts: só a equipe vê e mexe"
  on public.payouts for all
  using (public.is_staff())
  with check (public.is_staff());

create function public.mark_payout_paid(p_collaborator_id text)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  if not public.is_staff() then
    raise exception 'not allowed';
  end if;
  insert into public.payouts (collaborator_id, status, paid_at)
  values (p_collaborator_id, 'paid', current_date)
  on conflict (collaborator_id) do update
    set status = 'paid', paid_at = current_date, updated_at = now();
end;
$$;
