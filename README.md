# 🎮 Bingo LN — The Game Awards

Bingo multiplayer em tempo real para assistir ao **The Game Awards** com a galera do canal **Literalmente Nós**.

Cada pessoa entra com um nome, recebe uma **cartela 5x5 embaralhada** (todo mundo joga com os mesmos acontecimentos, mas em posições diferentes) e vai marcando a zoeira conforme ela rola ao vivo. Quem completa uma **linha, coluna ou diagonal** grita **BINGO** — e aparece no **ranking em tempo real**.

- 🔴 Login só com o nome (sem senha)
- 🔴 Salas por código (quem usa o mesmo código joga junto)
- 🔴 Cartela embaralhada por jogador
- 🔴 Sincronização em tempo real (lista de jogadores + ranking de bingo)
- 🔴 Editor de acontecimentos dentro do site (editar/adicionar, salva pra todos)
- 🔴 100% de graça para hospedar

---

## 🧰 Tecnologias

| Camada | Ferramenta | Custo |
|---|---|---|
| Front-end | React + Vite + Tailwind CSS | grátis |
| Tempo real + banco | Supabase (Postgres + Realtime) | grátis |
| Hospedagem | Vercel | grátis |

Para ~7 jogadores isso cabe folgadíssimo nos planos gratuitos.

---

## 🚀 Rodar localmente

```bash
npm install
npm run dev
```

Abra http://localhost:5173.

> Sem configurar o Supabase, o app roda em **modo offline** (você joga sozinho, sem sincronização). Isso serve só para testar o visual. Para jogar em grupo, siga os passos abaixo.

---

## 🟢 Passo 1 — Criar o backend (Supabase) — GRÁTIS

1. Acesse https://supabase.com e crie uma conta (pode entrar com o GitHub).
2. Clique em **New project**. Dê um nome (ex: `bingo-ln`), defina uma senha de banco (guarde ela) e escolha a região mais perto (ex: *South America (São Paulo)*).
3. Espere ~2 minutos o projeto subir.
4. No menu lateral, abra **SQL Editor** → **New query**.
5. Abra o arquivo [`supabase/schema.sql`](./supabase/schema.sql) deste projeto, copie **todo** o conteúdo, cole no editor e clique em **RUN**. Isso cria as tabelas e liga o tempo real.
6. Vá em **Project Settings** (ícone de engrenagem) → **API**. Copie:
   - **Project URL** (algo como `https://xxxx.supabase.co`)
   - **anon public** key (uma chave bem longa)

---

## 🟢 Passo 2 — Configurar as chaves localmente

1. Copie o arquivo `.env.example` para `.env`:

   ```bash
   # Windows PowerShell
   Copy-Item .env.example .env
   ```

2. Abra o `.env` e preencha com os dados do Passo 1:

   ```
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
   ```

3. Rode de novo: `npm run dev`. Agora, ao entrar na tela inicial, deve aparecer **"● Modo online (tempo real)"** em verde.

> O `.env` **não** vai para o GitHub (está no `.gitignore`). As chaves `anon` são públicas por natureza e seguras de usar no front-end.

---

## 🟢 Passo 3 — Subir o código para o GitHub

O repositório já existe: https://github.com/Guilherme-CunhaRdl/Bingo-LN

```bash
git init
git add .
git commit -m "Bingo LN - The Game Awards"
git branch -M main
git remote add origin https://github.com/Guilherme-CunhaRdl/Bingo-LN.git
git push -u origin main
```

---

## 🟢 Passo 4 — Publicar na internet (Vercel) — GRÁTIS

1. Acesse https://vercel.com e entre com o **GitHub**.
2. Clique em **Add New → Project** e **importe** o repositório `Bingo-LN`.
3. A Vercel detecta Vite sozinha. Antes de clicar em **Deploy**, abra **Environment Variables** e adicione as duas:
   - `VITE_SUPABASE_URL` = sua Project URL
   - `VITE_SUPABASE_ANON_KEY` = sua chave anon
4. Clique em **Deploy**. Em ~1 minuto você recebe um link público (ex: `https://bingo-ln.vercel.app`).
5. Mande esse link pros amigos. Todos digitam o **mesmo código de sala** (ex: `TGA`) e jogam juntos. 🎉

> Sempre que você der `git push`, a Vercel republica o site automaticamente.

---

## 🎲 Como jogar

1. Cada pessoa abre o site e digita **um nome** + o **mesmo código de sala**.
2. Todos recebem uma cartela 5x5 com os mesmos acontecimentos, embaralhados por jogador.
3. Durante o The Game Awards, cada um clica nos quadrados do que vai acontecendo.
4. Completou linha / coluna / diagonal → aparece **BINGO!** e você entra no ranking.
5. O painel lateral mostra o ranking (quem fez bingo primeiro) e o progresso de todo mundo ao vivo.

### Editar os acontecimentos
Dentro do jogo, clique em **⚙ Editar**. Você pode adicionar, editar e remover acontecimentos (mínimo 24). Ao salvar, a lista é compartilhada com **toda a sala** e as cartelas são regeradas.

---

## 📁 Estrutura

```
src/
  components/      # Telas e componentes (Join, Game, Cartela, Ranking, Editor)
  hooks/useRoom.js # Sincronização em tempo real com o Supabase (+ fallback offline)
  lib/
    bingo.js       # Montagem da cartela embaralhada e detecção de bingo
    supabase.js    # Cliente do Supabase
  data/
    defaultEvents.js  # Lista inicial de acontecimentos do TGA (estilo do canal)
supabase/
  schema.sql       # SQL para criar as tabelas no Supabase
```

Feito pro canal **Literalmente Nós** 🐒 — #SEI LA, o maior clássico gaymer.
