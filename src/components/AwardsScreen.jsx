import { useMemo, useState } from 'react'
import { AUTO_AWARDS } from '../data/defaultAwards'
import { resolveAutoWinners, tallyAwardVotes } from '../lib/awards'

// Cerimonia LN Awards: revela as categorias (automaticas + votacao) uma a uma.
export default function AwardsScreen({
  players,
  predictions,
  votes,
  voteCategories,
  onRestart,
  onOpenWrapped,
}) {
  // Resolve vencedores automaticos
  const autoWinners = useMemo(
    () => resolveAutoWinners(players, predictions, votes),
    [players, predictions, votes],
  )

  // Monta a lista final de categorias (auto + votacao) com o vencedor de cada
  const categories = useMemo(() => {
    const auto = AUTO_AWARDS.map((c) => ({
      ...c,
      winner: autoWinners[c.id] || '—',
    }))
    const voted = voteCategories.map((c) => {
      const { winnerName } = tallyAwardVotes(c.id, votes, players)
      return { ...c, winner: winnerName || '—' }
    })
    return [...auto, ...voted]
  }, [autoWinners, voteCategories, votes, players])

  const [revealed, setRevealed] = useState(0)
  const allRevealed = revealed >= categories.length

  return (
    <main className="mx-auto max-w-4xl px-3 py-6 sm:px-4">
      <div className="mb-8 text-center">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-ln-gray">
          The LN Awards
        </p>
        <h1 className="mt-1 font-display text-4xl text-white sm:text-5xl">
          LN <span className="text-ln-red">AWARDS</span>
        </h1>
        <p className="mt-2 text-xs text-ln-gray">
          {new Date().getFullYear()} • Uma premiacao de credibilidade questionavel
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {categories.map((cat, i) => {
          const show = i < revealed
          return (
            <div
              key={cat.id}
              className={[
                'rounded-2xl border p-5 text-center transition-all duration-300',
                show
                  ? 'animate-pop border-ln-red/50 bg-ln-panel/80 shadow-ln-glow'
                  : 'border-ln-border bg-ln-black/60',
              ].join(' ')}
            >
              <div className="text-3xl">{show ? cat.emoji : '❓'}</div>
              <p className="mt-1 font-display text-sm uppercase tracking-wider text-ln-red">
                {cat.title}
              </p>
              {show ? (
                <>
                  <p className="mt-2 font-display text-2xl text-white">{cat.winner}</p>
                  <p className="mt-1 text-xs text-ln-gray">{cat.desc}</p>
                </>
              ) : (
                <p className="mt-4 text-sm text-ln-gray">???</p>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-8 flex flex-col items-center gap-3">
        {!allRevealed ? (
          <button
            onClick={() => setRevealed((r) => r + 1)}
            className="w-full max-w-sm rounded-lg bg-ln-red py-3 font-display text-lg tracking-wide text-white transition hover:bg-ln-red-dark"
          >
            REVELAR PROXIMO 🥁
          </button>
        ) : (
          <>
            <p className="font-display text-lg text-white">E esses foram os LN Awards! 🎉</p>
            <button
              onClick={onOpenWrapped}
              className="w-full max-w-sm rounded-lg bg-ln-red py-3 font-display text-lg tracking-wide text-white transition hover:bg-ln-red-dark"
            >
              VER MEU LN WRAPPED ✨
            </button>
          </>
        )}
        <button
          onClick={onRestart}
          className="text-xs text-ln-gray underline transition hover:text-white"
        >
          Voltar ao jogo
        </button>
      </div>
    </main>
  )
}
