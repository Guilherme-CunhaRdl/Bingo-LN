-- =============================================================
-- Bingo LN - Migracao 04: LN Awards (categorias editaveis)
-- Cole no SQL Editor do Supabase e rode (RUN). Seguro rodar mais de uma vez.
-- =============================================================

-- Categorias de premio decididas por VOTACAO ficam na sala (editaveis pelo grupo).
-- As categorias AUTOMATICAS (Bingo do Ano, O Profeta, etc.) sao calculadas no app
-- a partir dos dados, entao nao precisam ficar no banco.
--
-- Formato de cada item em award_categories (jsonb array):
--   { "id": "mvp", "emoji": "🎭", "title": "MVP da Zoeira", "desc": "Escolha da comunidade" }
alter table public.rooms
  add column if not exists award_categories jsonb not null default '[]';

grant all on public.rooms to anon, authenticated;
