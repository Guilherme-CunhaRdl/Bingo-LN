// Painel lateral: ranking de quem fez bingo + lista de jogadores online.
// Mostra os dados da cartela ativa (board: 'tga' ou 'friends').
export default function PlayersPanel({ players, currentId, board = 'tga' }) {
  const isFriends = board === 'friends'
  const bingoKey = isFriends ? 'friend_bingo_at' : 'bingo_at'
  const progressKey = isFriends ? 'friend_progress' : 'progress'

  // Quem ja fez bingo nesta cartela, ordenado por horario (primeiro no topo)
  const winners = players
    .filter((p) => p[bingoKey])
    .sort((a, b) => new Date(a[bingoKey]) - new Date(b[bingoKey]))

  // Demais jogadores, ordenados por progresso nesta cartela
  const racing = players
    .filter((p) => !p[bingoKey])
    .sort((a, b) => (b[progressKey] || 0) - (a[progressKey] || 0))

  const medal = ['🥇', '🥈', '🥉']

  return (
    <div className="flex flex-col gap-4">
      {/* Ranking de bingo */}
      <section className="rounded-xl border border-ln-border bg-ln-panel/70 p-4">
        <h2 className="mb-3 font-display text-sm uppercase tracking-wider text-ln-red">
          🏆 Ranking {isFriends ? 'Amigos' : 'BINGO'}
        </h2>
        {winners.length === 0 ? (
          <p className="text-xs text-ln-gray">Ninguem fez bingo ainda. Bora!</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {winners.map((p, i) => (
              <li
                key={p.id}
                className={[
                  'flex items-center justify-between rounded-lg px-3 py-2 text-sm',
                  p.id === currentId ? 'bg-ln-red/20 ring-1 ring-ln-red' : 'bg-ln-black',
                ].join(' ')}
              >
                <span className="flex items-center gap-2 font-semibold text-white">
                  <span className="w-5 text-center">{medal[i] ?? `${i + 1}.`}</span>
                  {p.name}
                  {p.id === currentId && (
                    <span className="text-[10px] text-ln-gray">(voce)</span>
                  )}
                </span>
                <span className="font-display text-ln-red">BINGO</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Jogadores na sala */}
      <section className="rounded-xl border border-ln-border bg-ln-panel/70 p-4">
        <h2 className="mb-3 font-display text-sm uppercase tracking-wider text-ln-gray">
          👥 Na sala ({players.length})
        </h2>
        <ul className="flex flex-col gap-2">
          {racing.map((p) => (
            <li
              key={p.id}
              className={[
                'flex items-center justify-between rounded-lg px-3 py-2 text-sm',
                p.id === currentId ? 'bg-ln-red/10 ring-1 ring-ln-red/40' : 'bg-ln-black',
              ].join(' ')}
            >
              <span className="flex items-center gap-2 text-white">
                {p.name}
                {p.id === currentId && (
                  <span className="text-[10px] text-ln-gray">(voce)</span>
                )}
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-ln-border">
                  <span
                    className="block h-full bg-ln-red transition-all"
                    style={{
                      width: `${Math.min(100, ((p[progressKey] || 0) / 24) * 100)}%`,
                    }}
                  />
                </span>
                <span className="w-6 text-right text-xs text-ln-gray">
                  {p[progressKey] || 0}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
