-- =============================================================
-- Bingo LN - Migracao 02: Bingo dos Amigos + preparacao p/ Awards/Wrapped
-- Cole este arquivo no SQL Editor do Supabase e rode (RUN).
-- E seguro rodar mais de uma vez (tudo usa "if not exists").
-- =============================================================

-- --- Sala: segunda lista de acontecimentos (sobre os proprios membros) ---
alter table public.rooms
  add column if not exists friend_events jsonb not null default '[]';

-- Fase da partida: 'playing' (jogando) | 'voting' (votacao) | 'awards' (cerimonia)
alter table public.rooms
  add column if not exists phase text not null default 'playing';

-- --- Jogador: cartela do Bingo dos Amigos + balde de estatisticas ---
alter table public.players
  add column if not exists friend_marked jsonb not null default '[]';

alter table public.players
  add column if not exists friend_bingo_at timestamptz;

alter table public.players
  add column if not exists friend_progress int not null default 0;

-- Estatisticas livres p/ o Wrapped e os Awards (reacoes, cliques, etc.)
alter table public.players
  add column if not exists stats jsonb not null default '{}';

-- Garante grants (idempotente) nas colunas novas
grant all on public.rooms to anon, authenticated;
grant all on public.players to anon, authenticated;
