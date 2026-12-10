import { useState } from 'react'
import CrewDecor from './CrewDecor'
import { isSupabaseConfigured } from '../lib/supabase'
import { LN_LOGO, TGA_LOGO, MONKEY_MASCOT } from '../data/assets'

export default function JoinScreen({ onJoin }) {
  const [name, setName] = useState('')
  const [room, setRoom] = useState('TGA')

  const canJoin = name.trim().length >= 2 && room.trim().length >= 2

  function handleSubmit(e) {
    e.preventDefault()
    if (!canJoin) return
    onJoin({
      playerName: name.trim().slice(0, 20),
      roomCode: room.trim().toUpperCase().slice(0, 12).replace(/\s+/g, ''),
    })
  }

  return (
    <div className="ln-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pb-8 pt-24 sm:pb-10 sm:pt-28">
      {/* Bonecos da galera como decoracao de fundo (estilo Thumb) */}
      <CrewDecor />

      {/* Conteudo (fica por cima da decoracao) */}
      <div className="relative z-10 w-full max-w-md">
        {/* Cabecalho: macaco + logo LN + logo TGA */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="relative mb-1 flex flex-col items-center">
            {/* macaco mascote deitado em cima do logo (maior e mais visivel) */}
            <img
              src={MONKEY_MASCOT}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 left-1/2 w-56 -translate-x-1/2 opacity-100 mix-blend-screen sm:-top-20 sm:w-72"
            />
            <img
              src={LN_LOGO}
              alt="Literalmente Nos"
              className="relative mt-4 h-28 w-28 rounded-2xl border border-ln-border object-cover shadow-ln-glow sm:h-32 sm:w-32"
            />
          </div>

          <h1 className="mt-3 font-display text-4xl leading-none tracking-tight text-white sm:text-5xl">
            BINGO <span className="text-ln-red">LN</span>
          </h1>

          <img
            src={TGA_LOGO}
            alt="The Game Awards"
            className="mt-3 h-9 w-auto opacity-90 sm:h-11"
          />

          <p className="mt-3 max-w-xs text-sm text-ln-gray">
            Entra com teu nome, pega tua cartela e marca a zoeira ao vivo junto com a
            galera.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-ln-border bg-ln-panel/80 p-5 shadow-ln-glow backdrop-blur sm:p-6"
        >
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ln-gray">
            Teu nome
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Guilherme"
            maxLength={20}
            autoFocus
            className="mb-4 w-full rounded-lg border border-ln-border bg-ln-black px-4 py-3 text-white outline-none transition focus:border-ln-red focus:ring-1 focus:ring-ln-red"
          />

          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ln-gray">
            Codigo da sala
          </label>
          <input
            value={room}
            onChange={(e) => setRoom(e.target.value.toUpperCase())}
            placeholder="Ex: TGA"
            maxLength={12}
            className="mb-2 w-full rounded-lg border border-ln-border bg-ln-black px-4 py-3 font-mono uppercase tracking-widest text-white outline-none transition focus:border-ln-red focus:ring-1 focus:ring-ln-red"
          />
          <p className="mb-5 text-[11px] text-ln-gray">
            Todos que usarem o <b>mesmo codigo</b> jogam juntos na mesma sala.
          </p>

          <button
            type="submit"
            disabled={!canJoin}
            className="w-full rounded-lg bg-ln-red py-3 font-display text-lg tracking-wide text-white transition hover:bg-ln-red-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            ENTRAR
          </button>
        </form>

        <p className="mt-4 text-center text-[11px] text-ln-gray">
          {isSupabaseConfigured ? (
            <span className="text-green-400">● Modo online (tempo real)</span>
          ) : (
            <span className="text-yellow-500">
              ● Modo offline (teste local) — configure o Supabase para jogar em grupo
            </span>
          )}
        </p>
      </div>
    </div>
  )
}
