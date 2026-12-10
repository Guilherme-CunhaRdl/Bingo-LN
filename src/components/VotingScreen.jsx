// Fase de votacao: o grupo decide quais previsoes aconteceram e vota nas
// categorias de premio (as de votacao). Qualquer um pode ir para os Awards.
export default function VotingScreen({
  playerId,
  players,
  predictions,
  votes,
  voteCategories,
  castVote,
  onFinish,
}) {
  function myVote(targetType, targetId) {
    return votes.find(
      (v) =>
        v.voter_id === playerId &&
        v.target_type === targetType &&
        v.target_id === String(targetId),
    )?.value
  }

  function countYesNo(predId) {
    const vs = votes.filter(
      (v) => v.target_type === 'prediction' && v.target_id === String(predId),
    )
    return {
      yes: vs.filter((v) => v.value === 'yes').length,
      no: vs.filter((v) => v.value === 'no').length,
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-3 py-6 sm:px-4">
      <div className="mb-6 text-center">
        <h1 className="font-display text-3xl text-white sm:text-4xl">
          🗳️ <span className="text-ln-red">Votacao</span>
        </h1>
        <p className="mt-2 text-sm text-ln-gray">
          Hora de julgar. Vote quais previsoes aconteceram e escolha os premiados.
        </p>
      </div>

      {/* Votacao das previsoes */}
      <section className="mb-6 rounded-2xl border border-ln-border bg-ln-panel/70 p-5">
        <h2 className="mb-3 font-display text-lg text-white">As previsoes aconteceram?</h2>
        {predictions.length === 0 ? (
          <p className="text-xs text-ln-gray">Ninguem fez previsoes nesta partida.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {predictions.map((pred) => {
              const mine = myVote('prediction', pred.id)
              const { yes, no } = countYesNo(pred.id)
              return (
                <li
                  key={pred.id}
                  className="rounded-lg border border-ln-border bg-ln-black p-3"
                >
                  <p className="mb-2 text-sm text-white">
                    🔮 {pred.text}{' '}
                    <span className="text-[11px] text-ln-gray">— {pred.player_name}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => castVote('prediction', pred.id, 'yes')}
                      className={[
                        'rounded-lg border px-3 py-1 text-xs font-bold transition',
                        mine === 'yes'
                          ? 'border-green-500 bg-green-500/20 text-green-400'
                          : 'border-ln-border text-ln-gray hover:text-white',
                      ].join(' ')}
                    >
                      Aconteceu ✓ ({yes})
                    </button>
                    <button
                      onClick={() => castVote('prediction', pred.id, 'no')}
                      className={[
                        'rounded-lg border px-3 py-1 text-xs font-bold transition',
                        mine === 'no'
                          ? 'border-ln-red bg-ln-red/20 text-ln-red'
                          : 'border-ln-border text-ln-gray hover:text-white',
                      ].join(' ')}
                    >
                      Mentira ✗ ({no})
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Votacao das categorias de premio */}
      <section className="mb-6 rounded-2xl border border-ln-border bg-ln-panel/70 p-5">
        <h2 className="mb-3 font-display text-lg text-white">Premios por votacao</h2>
        <div className="flex flex-col gap-5">
          {voteCategories.map((cat) => {
            const mine = myVote('award', cat.id)
            return (
              <div key={cat.id}>
                <p className="mb-2 text-sm font-bold text-white">
                  {cat.emoji} {cat.title}
                  <span className="ml-2 text-[11px] font-normal text-ln-gray">
                    {cat.desc}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {players.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => castVote('award', cat.id, p.id)}
                      className={[
                        'rounded-lg border px-3 py-1 text-xs font-semibold transition',
                        mine === p.id
                          ? 'border-ln-red bg-ln-red/20 text-white'
                          : 'border-ln-border text-ln-gray hover:text-white',
                      ].join(' ')}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="flex flex-col items-center gap-2">
        <button
          onClick={onFinish}
          className="w-full max-w-sm rounded-lg bg-ln-red py-3 font-display text-lg tracking-wide text-white transition hover:bg-ln-red-dark"
        >
          REVELAR OS LN AWARDS 🏆
        </button>
        <p className="text-center text-[11px] text-ln-gray">
          Qualquer um pode revelar quando a galera terminar de votar.
        </p>
      </div>
    </main>
  )
}
