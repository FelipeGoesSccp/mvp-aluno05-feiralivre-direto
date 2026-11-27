-- Modelagem mínima do card + políticas de segurança (RLS)
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists public.banca_ofertas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  produto text not null,
  unidade text not null,
  valor numeric(10,2),
  foto_base64 text
);

-- Ativa Row Level Security (RLS)
alter table public.banca_ofertas enable row level security;

-- Política 1: Qualquer visitante ou cliente pode visualizar as ofertas frescas do dia
create policy "Leitura pública das ofertas da feira"
  on public.banca_ofertas
  for select
  using (true);

-- Política 2: Apenas usuários autenticados podem inserir ofertas vinculadas ao seu próprio user_id
create policy "Feirante autenticado cria própria oferta"
  on public.banca_ofertas
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Política 3: Apenas o autor da oferta pode editar seus próprios itens
create policy "Feirante edita própria oferta"
  on public.banca_ofertas
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Política 4: Apenas o autor da oferta pode excluir seus próprios itens
create policy "Feirante exclui própria oferta"
  on public.banca_ofertas
  for delete
  to authenticated
  using (auth.uid() = user_id);
