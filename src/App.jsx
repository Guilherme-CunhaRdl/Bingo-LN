import { useEffect, useState } from 'react'
import JoinScreen from './components/JoinScreen'
import GameScreen from './components/GameScreen'

const STORAGE_KEY = 'bingo-ln-session'

// Gera um id unico para o jogador (persistido no navegador).
function makePlayerId() {
  if (crypto?.randomUUID) return crypto.randomUUID()
  return 'p-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export default function App() {
  const [session, setSession] = useState(null)

  // Restaura sessao salva (ou le ?sala= da URL para pre-preencher).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        setSession(JSON.parse(saved))
        return
      }
    } catch {
      // ignora
    }
  }, [])

  function handleJoin({ playerName, roomCode }) {
    const newSession = {
      playerName,
      roomCode,
      playerId: makePlayerId(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSession))
    setSession(newSession)
  }

  function handleLeave() {
    localStorage.removeItem(STORAGE_KEY)
    setSession(null)
  }

  if (!session) {
    return <JoinScreen onJoin={handleJoin} />
  }

  return <GameScreen session={session} onLeave={handleLeave} />
}
