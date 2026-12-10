-- =============================================================
-- Bingo LN - Schema do Supabase
-- Cole TODO este arquivo no SQL Editor do Supabase e rode (RUN).
-- Painel: https://supabase.com/dashboard -> seu projeto -> SQL Editor
-- =============================================================

-- Tabela de salas
create table if not exists public.rooms (
  code         text primary key,              -- codigo da sala (ex: TGA24)
  events       jsonb not null default '[]',   -- lista de acontecimentos do bingo
  created_at   timestamptz not null default now()
);

-- Tabela de jogadores (um registro por pessoa por sala)
create table if not exists public.players (
  id           uuid primary key default gen_random_uuid(),
  room_code    text not null references public.rooms(code) on delete cascade,
  name         text not null,
  marked       jsonb not null default '[]',   -- indices marcados na cartela (0..24)
  bingo_at     timestamptz,                   -- quando gritou BINGO (null = ainda nao)
  progress     int not null default 0,        -- quantas celulas marcou
  created_at   timestamptz not null default now(),
  unique (room_code, name)
);

create index if not exists players_room_idx on public.players (room_code);

-- =============================================================
-- Realtime: habilita broadcast de mudancas nessas tabelas
-- =============================================================
alter publication supabase_realtime add table public.players;
alter publication supabase_realtime add table public.rooms;

-- =============================================================
-- RLS (Row Level Security)
-- Para um joguinho entre amigos, liberamos acesso publico via anon key.
-- (Nao guardamos nada sensivel: so nomes e marcacoes de bingo.)
-- =============================================================
alter table public.rooms enable row level security;
alter table public.players enable row level security;

drop policy if exists "rooms_all" on public.rooms;
create policy "rooms_all" on public.rooms
  for all using (true) with check (true);

drop policy if exists "players_all" on public.players;
create policy "players_all" on public.players
  for all using (true) with check (true);

-- =============================================================
-- GRANTS
-- Com as novas chaves publicas (sb_publishable_...), o RLS sozinho
-- nao basta: o papel "anon" precisa de permissao explicita nas tabelas.
-- =============================================================
grant usage on schema public to anon, authenticated;
grant all on public.rooms to anon, authenticated;
grant all on public.players to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
