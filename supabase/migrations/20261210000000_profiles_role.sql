-- Cargos (roles) de cada pessoa logada: client, employee ou admin.
-- Rode isso no SQL Editor do seu projeto Supabase (Dashboard > SQL Editor)
-- depois de preencher NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY
-- no .env.local. Até rodar, a plataforma funciona normalmente — ver
-- src/lib/auth/role.ts.

create type public.user_role as enum ('client', 'employee', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'client',
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Cada pessoa só lê/edita o próprio perfil (menos o cargo — ver abaixo).
create policy "profiles: ver o próprio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: editar o próprio perfil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- Cria o perfil automaticamente (como 'client') quando alguém se cadastra
-- em /register. Promover para employee/admin é feito manualmente no
-- Supabase (Table Editor > profiles) por enquanto.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
