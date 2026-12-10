// Monta a retrospectiva (LN Wrapped) de UM jogador a partir dos dados da partida.
import { tallyPredictions } from './awards'

// Define um "titulo da noite" sarcastico com base no desempenho.
function pickTitle({ rankPos, totalPlayers, acertos, erros, fezBingo, progresso }) {
  if (fezBingo && rankPos === 1)
    return { title: 'O LENDARIO', sub: 'Bingo do ano. Humildade zero.' }
  if (erros > acertos && erros >= 2)
    return { title: 'O ILUDIDO DO ANO', sub: 'A esperanca foi a ultima a morrer.' }
  if (acertos >= 2)
    return { title: 'O ORACULO', sub: 'Previu tudo e ainda achou pouco.' }
  if (progresso <= 3)
    return { title: 'O ESPECTADOR', sub: 'Veio pelo social, nao pelo bingo.' }
  if (rankPos === totalPlayers && totalPlayers > 1)
    return { title: 'O LANTERNINHA', sub: 'Alguem tinha que ser o ultimo.' }
  if (fezBingo) return { title: 'O COMPETITIVO', sub: 'Jogou pra ganhar, e ganhou algo.' }
  return { title: 'O PARTICIPANTE', sub: 'Esteve presente. As vezes.' }
}

export function buildWrapped({ me, players, predictions, votes }) {
  // posicao no ranking combinado (progresso TGA + amigos)
  const scoreOf = (p) => (p.progress || 0) + (p.friend_progress || 0)
  const sorted = [...players].sort((a, b) => scoreOf(b) - scoreOf(a))
  const rankPos = sorted.findIndex((p) => p.id === me.id) + 1
  const totalPlayers = players.length

  // previsoes certas/erradas (do tally da votacao)
  const tally = tallyPredictions(predictions, votes)
  const mineTally = tally[me.id] || { certas: 0, erradas: 0 }
  const totalPreds = mineTally.certas + mineTally.erradas
  const pctErrado = totalPreds ? Math.round((mineTally.erradas / totalPreds) * 100) : 0

  const marcadosTga = me.progress || 0
  const marcadosAmigos = me.friend_progress || 0
  const totalMarcado = marcadosTga + marcadosAmigos
  const fezBingo = Boolean(me.bingo_at || me.friend_bingo_at)

  // premios de votacao que o jogador ganhou
  const premiosGanhos = []
  const awardVotes = votes.filter((v) => v.target_type === 'award')
  const byCat = {}
  for (const v of awardVotes) {
    byCat[v.target_id] ||= {}
    byCat[v.target_id][v.value] = (byCat[v.target_id][v.value] || 0) + 1
  }
  for (const [catId, counts] of Object.entries(byCat)) {
    const winner = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0]
    if (winner === me.id) premiosGanhos.push(catId)
  }

  const title = pickTitle({
    rankPos,
    totalPlayers,
    acertos: mineTally.certas,
    erros: mineTally.erradas,
    fezBingo,
    progresso: totalMarcado,
  })

  return {
    name: me.name,
    title: title.title,
    subtitle: title.sub,
    rankPos,
    totalPlayers,
    marcadosTga,
    marcadosAmigos,
    totalMarcado,
    fezBingo,
    acertos: mineTally.certas,
    erros: mineTally.erradas,
    pctErrado,
    premiosGanhos: premiosGanhos.length,
  }
}
