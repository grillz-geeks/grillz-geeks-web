-- Correções de segurança do QA completo de 2026-12-18 (achados SEC-001,
-- BACK-001, BACK-002 do relatório). Rode isso no SQL Editor do seu
-- projeto Supabase (Dashboard > SQL Editor), depois de todas as
-- migrations anteriores.

-- SEC-001: a policy de INSERT de budget_requests estava
-- `to anon, authenticated with check (true)` — totalmente aberta.
-- Qualquer pessoa com a chave pública do Supabase (que fica no
-- navegador, por design) podia inserir uma linha direto pela REST API,
-- sem passar pela Server Action, com status já "approved" e client_id de
-- qualquer outra pessoa. Troca a policy por uma que exige que todo pedido
-- novo chegue como "pending" e, se vier com client_id preenchido, seja o
-- da própria pessoa logada (ou nenhum, pro site público sem login).
drop policy if exists "budget_requests: qualquer um pode enviar um pedido" on public.budget_requests;

create policy "budget_requests: qualquer um pode enviar um pedido pendente"
  on public.budget_requests for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and (client_id is null or client_id = auth.uid())
  );

-- BACK-001: faltava uma policy de UPDATE em budget_requests — por isso
-- approveBudgetRequest/rejectBudgetRequest nunca conseguiam gravar o
-- status real (RLS bloqueava silenciosamente, o pedido real chegava a
-- ser criado em `orders`, mas o orçamento original ficava preso em
-- "pending" pra sempre e podia ser aprovado de novo por engano).
create policy "budget_requests: equipe aprova/recusa pedidos"
  on public.budget_requests for update
  using (public.is_staff())
  with check (public.is_staff());

-- BACK-002 (limitação documentada, sem correção de banco ainda): a
-- policy de `orders` usa só `is_staff()`, que vale igual pra employee e
-- admin — não existe ainda um vínculo real entre colaborador e conta do
-- Supabase (`orders.collaborator_id` é texto livre, não uma referência a
-- auth.users — ver comentário em 20261217010000_orders.sql). Por isso um
-- employee com acesso ao devtools poderia, hoje, ler/editar pedidos de
-- outros colaboradores via API direta do Supabase (não só pela tela, que
-- já foi corrigida no achado PLAT-003). A correção completa — restringir
-- a policy de `orders` por colaborador de verdade — só dá pra fazer
-- quando colaboradores tiverem conta real vinculada (uma coluna tipo
-- `collaborator_user_id uuid references auth.users`, preenchida no
-- cadastro de colaboradores em Company). Até lá, a mitigação é a mesma
-- de sempre: não expor a chave de serviço, e confiar na regra aplicada
-- no código (já corrigida) pra tela — mas a API direta continua com essa
-- lacuna conhecida, registrada aqui pra não ser esquecida.
