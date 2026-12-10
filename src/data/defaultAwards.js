// LN Awards - categorias.
//
// AUTOMATICAS: calculadas a partir dos dados do jogo (nao editaveis, porque
// dependem de logica). O app decide o vencedor sozinho.
//
// POR VOTACAO: o grupo vota em quem merece. Editaveis pelo app (adicionar,
// renomear, remover). O mock da IA serve de base.

export const AUTO_AWARDS = [
  {
    id: 'bingo_do_ano',
    emoji: '🏆',
    title: 'Bingo do Ano',
    desc: 'Primeiro bingo da noite',
    kind: 'auto',
  },
  {
    id: 'o_profeta',
    emoji: '🔮',
    title: 'O Profeta',
    desc: 'Mais previsoes certas',
    kind: 'auto',
  },
  {
    id: 'inimigo_do_bingo',
    emoji: '💀',
    title: 'Inimigo do Bingo',
    desc: 'Menor progresso final',
    kind: 'auto',
  },
  {
    id: 'maior_iludido',
    emoji: '😵',
    title: 'Maior Iludido',
    desc: 'Mais previsoes erradas',
    kind: 'auto',
  },
]

// Categorias de votacao padrao (editaveis). Base no mock da IA.
export const DEFAULT_VOTE_AWARDS = [
  { id: 'mvp_zoeira', emoji: '🎭', title: 'MVP da Zoeira', desc: 'Escolha da comunidade' },
  {
    id: 'advogado_diabo',
    emoji: '⚖️',
    title: 'Advogado do Diabo',
    desc: 'Mais tribunais iniciados',
  },
  {
    id: 'votacao_popular',
    emoji: '🤡',
    title: 'Maior Palhaco',
    desc: 'Votacao popular',
  },
]
