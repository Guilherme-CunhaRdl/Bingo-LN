-- =============================================================
-- Bingo LN - Migracao 03: O Profeta (previsoes) + votacao generica
-- Cole no SQL Editor do Supabase e rode (RUN). Seguro rodar mais de uma vez.
-- =============================================================

-- --- Previsoes: cada jogador registra ate 3 antes do evento ---
create table if not exists public.predictions (
  id          uuid primary key default gen_random_uuid(),
  room_code   text not null references public.rooms(code) on delete cascade,
  player_id   uuid not null,
  player_name text not null,
  text        text not null,
  created_at  timestamptz not null default now()
);

create index if not exists predictions_room_idx on public.predictions (room_code);

-- --- Votos genericos (servem p/ previsoes E categorias de premio) ---
-- target_type: 'prediction' | 'award'
-- target_id:   id da previsao, OU chave da categoria do premio (ex: 'mvp')
-- value:       p/ previsao -> 'yes'/'no' ; p/ premio -> id/nome do votado
create table if not exists public.votes (
  id          uuid primary key default gen_random_uuid(),
  room_code   text not null references public.rooms(code) on delete cascade,
  voter_id    uuid not null,
  target_type text not null,
  target_id   text not null,
  value       text not null,
  created_at  timestamptz not null default now(),
  -- cada votante vota uma vez por alvo (pode trocar o voto via upsert)
  unique (room_code, voter_id, target_type, target_id)
);

create index if not exists votes_room_idx on public.votes (room_code);

-- Flag na sala: quando as previsoes ja foram travadas (jogo comecou)
alter table public.rooms
  add column if not exists predictions_locked boolean not null default false;

-- --- Realtime + grants ---
alter publication supabase_realtime add table public.predictions;
alter publication supabase_realtime add table public.votes;

alter table public.predictions enable row level security;
alter table public.votes enable row level security;

drop policy if exists "predictions_all" on public.predictions;
create policy "predictions_all" on public.predictions for all using (true) with check (true);

drop policy if exists "votes_all" on public.votes;
create policy "votes_all" on public.votes for all using (true) with check (true);

grant all on public.predictions to anon, authenticated;
grant all on public.votes to anon, authenticated;
grant all on public.rooms to anon, authenticated;
