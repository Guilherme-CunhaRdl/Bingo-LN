import { useState } from 'react'

// Fase "O Profeta": antes do evento, cada um registra ate 3 previsoes absurdas.
// Qualquer jogador pode travar as previsoes e comecar o jogo.
export default function ProphetScreen({
  playerId,
  playerName,
  predictions,
  addPrediction,
  removePrediction,
  onStart,
}) {
  const [text, setText] = useState('')

  const mine = predictions.filter((p) => p.player_id === playerId)
  const canAdd = mine.length < 3 && text.trim().length >= 3

  function submit(e) {
    e.preventDefault()
    if (!canAdd) return
    addPrediction(text)
    setText('')
  }

  // agrupa previsoes por jogador (pra mostrar o mural)
  const byPlayer = predictions.reduce((acc, p) => {
    ;(acc[p.player_name] ||= []).push(p)
    return acc
  }, {})

  return (
    <main className="mx-auto max-w-3xl px-3 py-6 sm:px-4">
      <div className="mb-6 text-center">
        <h1 className="font-display text-3xl text-white sm:text-4xl">
          🔮 O <span className="text-ln-red">Profeta</span>
        </h1>
        <p className="mt-2 text-sm text-ln-gray">
          Antes do The Game Awards comecar, registre ate <b>3 previsoes absurdas</b>. No
          fim da noite, o grupo vota quais aconteceram de verdade.
        </p>
      </div>

      {/* Minhas previsoes */}
      <section className="mb-6 rounded-2xl border border-ln-border bg-ln-panel/70 p-5">
        <h2 className="mb-3 font-display text-lg text-white">
          Suas previsoes ({mine.length}/3)
        </h2>

        <ul className="mb-4 flex flex-col gap-2">
          {mine.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between rounded-lg border border-ln-border bg-ln-black px-3 py-2 text-sm text-white"
            >
              <span>🔮 {p.text}</span>
              <button
                onClick={() => removePrediction(p.id)}
                className="rounded border border-ln-border px-2 py-0.5 text-xs text-ln-gray transition hover:border-ln-red hover:text-ln-red"
              >
                remover
              </button>
            </li>
          ))}
          {mine.length === 0 && (
            <li className="text-xs text-ln-gray">Voce ainda nao fez nenhuma previsao.</li>
          )}
        </ul>

        {mine.length < 3 && (
          <form onSubmit={submit} className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={120}
              placeholder="Ex: O Kojima vai chorar no palco"
              className="flex-1 rounded-lg border border-ln-border bg-ln-black px-3 py-2 text-sm text-white outline-none focus:border-ln-red"
            />
            <button
              type="submit"
              disabled={!canAdd}
              className="rounded-lg bg-ln-red px-4 py-2 text-sm font-bold text-white transition hover:bg-ln-red-dark disabled:opacity-40"
            >
              + Prever
            </button>
          </form>
        )}
      </section>

      {/* Mural de previsoes da galera */}
      <section className="mb-6 rounded-2xl border border-ln-border bg-ln-panel/70 p-5">
        <h2 className="mb-3 font-display text-lg text-white">Mural do grupo</h2>
        {Object.keys(byPlayer).length === 0 ? (
          <p className="text-xs text-ln-gray">Ninguem previu nada ainda. Seja o primeiro!</p>
        ) : (
          <div className="flex flex-col gap-4">
            {Object.entries(byPlayer).map(([nome, preds]) => (
              <div key={nome}>
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-ln-red">
                  {nome}
                </p>
                <ul className="flex flex-col gap-1">
                  {preds.map((p) => (
                    <li key={p.id} className="text-sm text-ln-gray">
                      🔮 {p.text}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Comecar */}
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={onStart}
          className="w-full max-w-sm rounded-lg bg-ln-red py-3 font-display text-lg tracking-wide text-white transition hover:bg-ln-red-dark"
        >
          TRAVAR PREVISOES E COMECAR 🎬
        </button>
        <p className="text-center text-[11px] text-ln-gray">
          Qualquer um pode comecar. Depois disso, ninguem edita as previsoes.
        </p>
      </div>
    </main>
  )
}
