// Utilitarios do jogo de Bingo.

export const FREE_LABEL = 'LN LIVRE'

// Gerador de numero pseudo-aleatorio deterministico (mulberry32).
// Com a mesma seed, sempre produz a mesma sequencia -> cartela estavel por jogador.
function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Transforma uma string (ex: nome do jogador + sala) em um numero de seed.
export function hashSeed(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// Embaralha uma copia do array usando Fisher-Yates com RNG deterministico.
function seededShuffle(array, rng) {
  const a = [...array]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Monta uma cartela 5x5 (25 celulas) para um jogador.
// O centro (indice 12) e sempre o espaco LIVRE, ja marcado.
// Mesma seed = mesma cartela, entao cada jogador ve sempre a sua cartela.
export function buildCard(events, seed) {
  const rng = mulberry32(seed)
  const pool = seededShuffle(events, rng)
  const picked = pool.slice(0, 24) // 24 itens + 1 espaco livre = 25

  const cells = []
  let p = 0
  for (let i = 0; i < 25; i++) {
    if (i === 12) {
      cells.push({ id: 'FREE', label: FREE_LABEL, free: true })
    } else {
      cells.push({ id: `c${i}`, label: picked[p] ?? `??? ${i}`, free: false })
      p++
    }
  }
  return cells
}

// Linhas / colunas / diagonais de uma grade 5x5 (indices 0..24).
const WINNING_LINES = (() => {
  const lines = []
  for (let r = 0; r < 5; r++) lines.push([0, 1, 2, 3, 4].map((c) => r * 5 + c))
  for (let c = 0; c < 5; c++) lines.push([0, 1, 2, 3, 4].map((r) => r * 5 + c))
  lines.push([0, 6, 12, 18, 24])
  lines.push([4, 8, 12, 16, 20])
  return lines
})()

// Dado o conjunto de indices marcados, retorna info de vitoria.
export function checkWin(markedSet) {
  const marked = (i) => markedSet.has(i) || i === 12 // centro sempre conta
  const completedLines = WINNING_LINES.filter((line) => line.every(marked))
  const fullCard = Array.from({ length: 25 }, (_, i) => i).every(marked)
  return {
    hasLine: completedLines.length > 0,
    lineCount: completedLines.length,
    fullCard,
    completedLines,
  }
}

// Conta quantas celulas (fora o centro livre) estao marcadas -> usado no progresso.
export function countMarked(markedSet) {
  let n = 0
  for (const i of markedSet) if (i !== 12) n++
  return n
}
