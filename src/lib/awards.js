// Calcula os vencedores dos LN Awards a partir dos dados da partida.

// Conta quantas previsoes de cada jogador foram APROVADAS na votacao.
// Uma previsao e aprovada se teve mais votos "yes" do que "no".
export function tallyPredictions(predictions, votes) {
  const result = {} // player_id -> { name, certas, erradas }
  for (const pred of predictions) {
    const predVotes = votes.filter(
      (v) => v.target_type === 'prediction' && v.target_id === String(pred.id),
    )
    const yes = predVotes.filter((v) => v.value === 'yes').length
    const no = predVotes.filter((v) => v.value === 'no').length
    const approved = yes > no && yes > 0

    result[pred.player_id] ||= { name: pred.player_name, certas: 0, erradas: 0 }
    if (approved) result[pred.player_id].certas++
    else result[pred.player_id].erradas++
  }
  return result
}

// Conta os votos de uma categoria de premio (target = valor votado = player_id).
// Retorna { winnerId, winnerName, counts }.
export function tallyAwardVotes(categoryId, votes, players) {
  const catVotes = votes.filter(
    (v) => v.target_type === 'award' && v.target_id === String(categoryId),
  )
  const counts = {}
  for (const v of catVotes) counts[v.value] = (counts[v.value] || 0) + 1

  let winnerId = null
  let max = 0
  for (const [pid, n] of Object.entries(counts)) {
    if (n > max) {
      max = n
      winnerId = pid
    }
  }
  const winner = players.find((p) => p.id === winnerId)
  return { winnerId, winnerName: winner?.name || null, counts, total: catVotes.length }
}

// Resolve os vencedores das categorias AUTOMATICAS.
export function resolveAutoWinners(players, predictions, votes) {
  const out = {}

  // Bingo do Ano: primeiro bingo_at (considera as duas cartelas)
  const withBingo = players
    .map((p) => ({
      p,
      t: [p.bingo_at, p.friend_bingo_at].filter(Boolean).sort()[0] || null,
    }))
    .filter((x) => x.t)
    .sort((a, b) => new Date(a.t) - new Date(b.t))
  out.bingo_do_ano = withBingo[0]?.p?.name || null

  // Inimigo do Bingo: menor progresso somado
  if (players.length) {
    const worst = [...players].sort(
      (a, b) =>
        (a.progress || 0) + (a.friend_progress || 0) -
        ((b.progress || 0) + (b.friend_progress || 0)),
    )[0]
    out.inimigo_do_bingo = worst?.name || null
  }

  // O Profeta / Maior Iludido: do tally de previsoes
  const tally = tallyPredictions(predictions, votes)
  let profeta = null
  let iludido = null
  let maxCertas = -1
  let maxErradas = -1
  for (const info of Object.values(tally)) {
    if (info.certas > maxCertas) {
      maxCertas = info.certas
      profeta = info.name
    }
    if (info.erradas > maxErradas) {
      maxErradas = info.erradas
      iludido = info.name
    }
  }
  out.o_profeta = maxCertas > 0 ? profeta : null
  out.maior_iludido = maxErradas > 0 ? iludido : null

  return out
}
