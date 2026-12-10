import { useEffect, useMemo, useRef, useState } from 'react'
import Header from './Header'
import BingoCard from './BingoCard'
import PlayersPanel from './PlayersPanel'
import EventsEditor from './EventsEditor'
import GameDecor from './GameDecor'
import { useRoom } from '../hooks/useRoom'
import { buildCard, hashSeed, checkWin, countMarked } from '../lib/bingo'

export default function GameScreen({ session, onLeave }) {
  const { roomCode, playerName, playerId } = session
  const {
    online,
    connected,
    realtimeOk,
    error,
    events,
    players,
    updateMarked,
    saveEvents,
    leaveRoom,
  } = useRoom(session)

  const [marked, setMarked] = useState(new Set())
  const [showEditor, setShowEditor] = useState(false)
  const [bingoShown, setBingoShown] = useState(false)
  const [copied, setCopied] = useState(false)

  // Cartela estavel por jogador: seed = nome + sala.
  const cells = useMemo(
    () => buildCard(events, hashSeed(`${roomCode}::${playerName}`)),
    [events, roomCode, playerName],
  )

  // Se os eventos mudarem (edicao), limpa as marcacoes que nao fazem mais sentido.
  useEffect(() => {
    setMarked(new Set())
  }, [events])

  const win = useMemo(() => checkWin(marked), [marked])

  const winningIndices = useMemo(() => {
    const s = new Set()
    win.completedLines.forEach((line) => line.forEach((i) => s.add(i)))
    return s
  }, [win])

  function toggleCell(i) {
    setMarked((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)

      const arr = Array.from(next)
      const progress = countMarked(next)
      const result = checkWin(next)
      const bingoAt = result.hasLine ? new Date().toISOString() : null
      updateMarked(arr, progress, bingoAt)
      return next
    })
  }

  // Dispara a tela de BINGO apenas na TRANSICAO de "sem bingo" -> "com bingo".
  // Assim, depois de fechar o overlay ele nao reabre sozinho (so volta a
  // aparecer se o jogador desmarcar e completar o bingo de novo).
  const hadLineRef = useRef(false)
  useEffect(() => {
    if (win.hasLine && !hadLineRef.current) setBingoShown(true)
    hadLineRef.current = win.hasLine
  }, [win.hasLine])

  function copyRoomLink() {
    const url = `${window.location.origin}${window.location.pathname}?sala=${roomCode}`
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }

  async function handleLeave() {
    await leaveRoom()
    onLeave()
  }

  return (
    <div className="ln-bg relative min-h-screen">
      {/* Decoracao de fundo (mascotes/jogos) */}
      <GameDecor />

      {/* Conteudo por cima da decoracao */}
      <div className="relative z-10">
      <Header
        right={
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={copyRoomLink}
              className="rounded-lg border border-ln-border bg-ln-black px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:border-ln-red sm:px-3 sm:text-xs"
              title="Copiar link da sala"
            >
              {copied ? 'Copiado!' : `Sala ${roomCode}`}
            </button>
            <button
              onClick={() => setShowEditor(true)}
              className="rounded-lg border border-ln-border bg-ln-black px-2.5 py-1.5 text-[11px] font-semibold text-ln-gray transition hover:border-ln-red hover:text-white sm:px-3 sm:text-xs"
              title="Editar acontecimentos"
            >
              ⚙<span className="hidden sm:inline"> Editar</span>
            </button>
            <button
              onClick={handleLeave}
              className="rounded-lg border border-ln-border bg-ln-black px-2.5 py-1.5 text-[11px] font-semibold text-ln-gray transition hover:border-ln-red hover:text-white sm:px-3 sm:text-xs"
            >
              Sair
            </button>
          </div>
        }
      />

      {/* Barra de status */}
      <div className="flex items-center justify-center gap-2 border-b border-ln-border bg-ln-dark px-4 py-1.5 text-[11px]">
        {online ? (
          !connected ? (
            <span className="text-yellow-500">● Conectando...</span>
          ) : realtimeOk ? (
            <span className="text-green-400">● Conectado em tempo real</span>
          ) : (
            <span className="text-green-400">● Conectado (sincronizando a cada 3s)</span>
          )
        ) : (
          <span className="text-yellow-500">● Modo offline (teste local)</span>
        )}
        {error && <span className="text-ln-red">• {error}</span>}
      </div>

      <main className="mx-auto grid max-w-6xl gap-5 px-2 py-4 sm:gap-6 sm:px-4 sm:py-6 lg:grid-cols-[1fr_320px]">
        {/* Cartela */}
        <section>
          <div className="mb-3 flex items-end justify-between gap-2">
            <h1 className="font-display text-xl text-white sm:text-3xl">
              Cartela de <span className="text-ln-red">{playerName}</span>
            </h1>
            <span className="text-xs text-ln-gray">
              {countMarked(marked)} / 24 marcados
            </span>
          </div>

          <BingoCard
            cells={cells}
            markedSet={marked}
            winningIndices={winningIndices}
            onToggle={toggleCell}
          />

          <p className="mt-3 text-center text-xs text-ln-gray">
            Marque os acontecimentos conforme eles rolam no The Game Awards. Complete uma
            linha, coluna ou diagonal para gritar BINGO!
          </p>
        </section>

        {/* Painel lateral */}
        <aside>
          <PlayersPanel players={players} currentId={playerId} />
        </aside>
      </main>
      </div>

      {/* Overlay de BINGO */}
      {bingoShown && (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/85 backdrop-blur"
          onClick={() => setBingoShown(false)}
        >
          <div className="animate-pop text-center">
            <p className="font-display text-6xl text-ln-red drop-shadow-[0_0_20px_rgba(255,30,30,0.6)] sm:text-8xl">
              BINGO!
            </p>
            <p className="mt-4 font-display text-2xl text-white">{playerName} fez bingo! 🎉</p>
            <p className="mt-6 text-sm text-ln-gray">(clique para fechar)</p>
          </div>
        </div>
      )}

      {/* Editor de acontecimentos */}
      {showEditor && (
        <EventsEditor
          events={events}
          onClose={() => setShowEditor(false)}
          onSave={(list) => {
            saveEvents(list)
            setShowEditor(false)
          }}
        />
      )}
    </div>
  )
}
