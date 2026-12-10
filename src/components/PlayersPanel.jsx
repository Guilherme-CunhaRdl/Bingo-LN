// Painel lateral: ranking de quem fez bingo + lista de jogadores online.
export default function PlayersPanel({ players, currentId }) {
  // Quem ja fez bingo, ordenado por horario (quem gritou primeiro fica no topo)
  const winners = players
    .filter((p) => p.bingo_at)
    .sort((a, b) => new Date(a.bingo_at) - new Date(b.bingo_at))

  // Demais jogadores, ordenados por progresso
  const racing = players
    .filter((p) => !p.bingo_at)
    .sort((a, b) => (b.progress || 0) - (a.progress || 0))

  const medal = ['🥇', '🥈', '🥉']

  return (
    <div className="flex flex-col gap-4">
      {/* Ranking de bingo */}
      <section className="rounded-xl border border-ln-border bg-ln-panel/70 p-4">
        <h2 className="mb-3 font-display text-sm uppercase tracking-wider text-ln-red">
          🏆 Ranking BINGO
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
                    style={{ width: `${Math.min(100, ((p.progress || 0) / 24) * 100)}%` }}
                  />
                </span>
                <span className="w-6 text-right text-xs text-ln-gray">
                  {p.progress || 0}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
