-- Banco do painel administrativo da Innova (Supabase)
-- Uma tabela genérica guarda as mesmas coleções do dashboard antigo
-- (proposals, entradas, saidas, escalas, materiais, leads, ...).

create table if not exists public.docs (
  collection text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  version int not null default 1,
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

-- Só quem está nesta lista acessa os dados
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.docs enable row level security;
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create policy "admin le docs" on public.docs for select to authenticated using (public.is_admin());
create policy "admin cria docs" on public.docs for insert to authenticated with check (public.is_admin());
create policy "admin altera docs" on public.docs for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin apaga docs" on public.docs for delete to authenticated using (public.is_admin());
create policy "admin ve o proprio cadastro" on public.admins for select to authenticated using (user_id = auth.uid());

revoke all on public.docs from anon;
revoke all on public.admins from anon;

alter publication supabase_realtime add table public.docs;
