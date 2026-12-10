import { useState } from 'react'
import Logo from './Logo'
import { isSupabaseConfigured } from '../lib/supabase'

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
    <div className="ln-bg flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size={96} className="mb-3 drop-shadow-[0_0_12px_rgba(255,30,30,0.25)]" />
          <h1 className="font-display text-4xl leading-none tracking-tight text-white sm:text-5xl">
            BINGO <span className="text-ln-red">LN</span>
          </h1>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.3em] text-ln-gray">
            The Game Awards
          </p>
          <p className="mt-4 max-w-xs text-sm text-ln-gray">
            Entra com teu nome, pega tua cartela e marca a zoeira ao vivo junto com a
            galera.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-ln-border bg-ln-panel/70 p-6 shadow-ln-glow backdrop-blur"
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
