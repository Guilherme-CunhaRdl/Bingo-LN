import { useEffect, useMemo, useRef, useState } from 'react'
import Header from './Header'
import BingoCard from './BingoCard'
import PlayersPanel from './PlayersPanel'
import EventsEditor from './EventsEditor'
import GameDecor from './GameDecor'
import ProphetScreen from './ProphetScreen'
import VotingScreen from './VotingScreen'
import AwardsScreen from './AwardsScreen'
import AwardsEditor from './AwardsEditor'
import WrappedScreen from './WrappedScreen'
import { useRoom } from '../hooks/useRoom'
import { usePredictions } from '../hooks/usePredictions'
import { buildCard, hashSeed, checkWin, countMarked } from '../lib/bingo'

export default function GameScreen({ session, onLeave }) {
  const { roomCode, playerName, playerId } = session
  const {
    online,
    connected,
    realtimeOk,
    error,
    events,
    friendEvents,
    phase,
    awardCategories,
    players,
    updateMarked,
    saveEvents,
    saveFriendEvents,
    saveAwardCategories,
    setRoomPhase,
    lockPredictionsAndStart,
    leaveRoom,
  } = useRoom(session)

  const { predictions, votes, addPrediction, removePrediction, castVote } =
    usePredictions(session)

  const [board, setBoard] = useState('tga') // 'tga' | 'friends'
  const [markedTga, setMarkedTga] = useState(new Set())
  const [markedFriends, setMarkedFriends] = useState(new Set())
  const [showEditor, setShowEditor] = useState(false)
  const [showAwardsEditor, setShowAwardsEditor] = useState(false)
  const [showWrapped, setShowWrapped] = useState(false)
  const [bingoShown, setBingoShown] = useState(false)
  const [copied, setCopied] = useState(false)

  const isFriends = board === 'friends'
  const activeEvents = isFriends ? friendEvents : events
  const marked = isFriends ? markedFriends : markedTga
  const setMarked = isFriends ? setMarkedFriends : setMarkedTga

  // Cartela estavel por jogador e por cartela: seed = sala + nome + tipo.
  const cells = useMemo(
    () => buildCard(activeEvents, hashSeed(`${roomCode}::${playerName}::${board}`)),
    [activeEvents, roomCode, playerName, board],
  )

  // Se a lista de acontecimentos mudar (edicao), limpa as marcacoes daquela cartela.
  useEffect(() => {
    setMarkedTga(new Set())
  }, [events])
  useEffect(() => {
    setMarkedFriends(new Set())
  }, [friendEvents])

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
      updateMarked(board, arr, progress, bingoAt)
      return next
    })
  }

  // Overlay de BINGO so na transicao "sem bingo" -> "com bingo", por cartela.
  const hadLineTga = useRef(false)
  const hadLineFriends = useRef(false)
  useEffect(() => {
    const ref = isFriends ? hadLineFriends : hadLineTga
    if (win.hasLine && !ref.current) setBingoShown(true)
    ref.current = win.hasLine
  }, [win.hasLine, isFriends])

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
      <GameDecor />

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
                onClick={() => setShowAwardsEditor(true)}
                className="rounded-lg border border-ln-border bg-ln-black px-2.5 py-1.5 text-[11px] font-semibold text-ln-gray transition hover:border-ln-red hover:text-white sm:px-3 sm:text-xs"
                title="Editar categorias de premio"
              >
                🏆<span className="hidden sm:inline"> Premios</span>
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

        {phase === 'prophet' ? (
          <ProphetScreen
            playerId={playerId}
            playerName={playerName}
            predictions={predictions}
            addPrediction={addPrediction}
            removePrediction={removePrediction}
            onStart={lockPredictionsAndStart}
          />
        ) : phase === 'voting' ? (
          <VotingScreen
            playerId={playerId}
            players={players}
            predictions={predictions}
            votes={votes}
            voteCategories={awardCategories}
            castVote={castVote}
            onFinish={() => setRoomPhase('awards')}
          />
        ) : phase === 'awards' ? (
          <AwardsScreen
            players={players}
            predictions={predictions}
            votes={votes}
            voteCategories={awardCategories}
            onRestart={() => setRoomPhase('playing')}
            onOpenWrapped={() => setShowWrapped(true)}
          />
        ) : (
          <>
            {/* Abas das cartelas */}
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-2 pt-4 sm:px-4">
              <button
                onClick={() => setBoard('tga')}
                className={[
                  'flex-1 rounded-lg border px-3 py-2 text-sm font-bold transition sm:flex-none',
                  !isFriends
                    ? 'border-ln-red bg-ln-red/15 text-white'
                    : 'border-ln-border bg-ln-panel text-ln-gray hover:text-white',
                ].join(' ')}
              >
                🎮 Bingo TGA
              </button>
              <button
                onClick={() => setBoard('friends')}
                className={[
                  'flex-1 rounded-lg border px-3 py-2 text-sm font-bold transition sm:flex-none',
                  isFriends
                    ? 'border-ln-red bg-ln-red/15 text-white'
                    : 'border-ln-border bg-ln-panel text-ln-gray hover:text-white',
                ].join(' ')}
              >
                🐒 Bingo dos Amigos
              </button>

              {/* Encerrar o jogo e ir pra votacao (qualquer um pode) */}
              <button
                onClick={() => {
                  if (confirm('Encerrar o jogo e ir para a votacao / LN Awards?'))
                    setRoomPhase('voting')
                }}
                className="ml-auto rounded-lg border border-ln-border bg-ln-black px-3 py-2 text-xs font-bold text-ln-gray transition hover:border-ln-red hover:text-white"
              >
                Encerrar → Votacao 🗳️
              </button>
            </div>

            <main className="mx-auto grid max-w-6xl gap-5 px-2 py-4 sm:gap-6 sm:px-4 sm:py-6 lg:grid-cols-[1fr_320px]">
              {/* Cartela */}
              <section>
                <div className="mb-3 flex items-end justify-between gap-2">
                  <h1 className="font-display text-xl text-white sm:text-3xl">
                    {isFriends ? 'Amigos' : 'Cartela'} de{' '}
                    <span className="text-ln-red">{playerName}</span>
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
                  {isFriends
                    ? 'Marque a zoeira que os membros do canal aprontarem durante a live!'
                    : 'Marque os acontecimentos do The Game Awards. Complete linha, coluna ou diagonal para o BINGO!'}
                </p>
              </section>

              {/* Painel lateral */}
              <aside>
                <PlayersPanel players={players} currentId={playerId} board={board} />
              </aside>
            </main>
          </>
        )}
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
            <p className="mt-4 font-display text-2xl text-white">
              {playerName} fez bingo{isFriends ? ' dos amigos' : ''}! 🎉
            </p>
            <p className="mt-6 text-sm text-ln-gray">(clique para fechar)</p>
          </div>
        </div>
      )}

      {/* Editor de acontecimentos (edita a cartela ativa) */}
      {showEditor && (
        <EventsEditor
          title={isFriends ? 'Editar Bingo dos Amigos' : 'Editar acontecimentos do TGA'}
          events={activeEvents}
          onClose={() => setShowEditor(false)}
          onSave={(list) => {
            if (isFriends) saveFriendEvents(list)
            else saveEvents(list)
            setShowEditor(false)
          }}
        />
      )}

      {/* Editor de categorias de premio (por votacao) */}
      {showAwardsEditor && (
        <AwardsEditor
          categories={awardCategories}
          onClose={() => setShowAwardsEditor(false)}
          onSave={(list) => {
            saveAwardCategories(list)
            setShowAwardsEditor(false)
          }}
        />
      )}

      {/* LN Wrapped (retrospectiva individual) */}
      {showWrapped && (
        <WrappedScreen
          me={players.find((p) => p.id === playerId) || { id: playerId, name: playerName }}
          players={players}
          predictions={predictions}
          votes={votes}
          onClose={() => setShowWrapped(false)}
        />
      )}
    </div>
  )
}
