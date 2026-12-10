import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { DEFAULT_EVENTS } from '../data/defaultEvents'

// Hook que gerencia uma sala de bingo: jogadores, acontecimentos e sincronizacao.
//
// Se o Supabase estiver configurado (variaveis de ambiente), funciona em tempo
// real para todos os jogadores. Caso contrario, cai em "modo offline" (local),
// util para testar o visual antes de ligar o backend.
export function useRoom({ roomCode, playerName, playerId }) {
  const [events, setEvents] = useState(DEFAULT_EVENTS)
  const [players, setPlayers] = useState([])
  const [connected, setConnected] = useState(false)
  const [realtimeOk, setRealtimeOk] = useState(false)
  const [error, setError] = useState(null)
  const online = isSupabaseConfigured

  const channelRef = useRef(null)

  // ----- Carrega / cria a sala e entra como jogador -----
  useEffect(() => {
    if (!roomCode || !playerName || !playerId) return
    let cancelled = false

    async function joinOffline() {
      // Modo offline: jogador sozinho, eventos default.
      setEvents(DEFAULT_EVENTS)
      setPlayers([
        { id: playerId, name: playerName, marked: [], bingo_at: null, progress: 0 },
      ])
      setConnected(true)
    }

    async function joinOnline() {
      try {
        // 1. Garante que a sala existe
        const { data: room } = await supabase
          .from('rooms')
          .select('*')
          .eq('code', roomCode)
          .maybeSingle()

        if (!room) {
          await supabase
            .from('rooms')
            .insert({ code: roomCode, events: DEFAULT_EVENTS })
          setEvents(DEFAULT_EVENTS)
        } else {
          setEvents(
            Array.isArray(room.events) && room.events.length >= 24
              ? room.events
              : DEFAULT_EVENTS,
          )
        }

        // 2. Entra como jogador (upsert por room_code + name)
        await supabase.from('players').upsert(
          {
            id: playerId,
            room_code: roomCode,
            name: playerName,
          },
          { onConflict: 'room_code,name' },
        )

        // 3. Carrega lista inicial de jogadores
        await refreshPlayers()

        if (!cancelled) setConnected(true)
      } catch (e) {
        if (!cancelled) setError(e.message || 'Erro ao conectar na sala')
      }
    }

    async function refreshPlayers() {
      const { data, error: err } = await supabase
        .from('players')
        .select('*')
        .eq('room_code', roomCode)
        .order('created_at', { ascending: true })
      if (err) {
        console.error('[useRoom] erro ao ler players:', err)
        if (!cancelled) setError(`Leitura: ${err.message}`)
        return
      }
      if (!cancelled && data) {
        // Nao sobrescreve a marcacao do PROPRIO jogador com dados possivelmente
        // atrasados do servidor (evita "piscar" o que voce acabou de marcar).
        setPlayers((prev) => {
          const mine = prev.find((p) => p.id === playerId)
          return data.map((p) =>
            p.id === playerId && mine ? { ...p, marked: mine.marked } : p,
          )
        })
      }
    }

    async function refreshEvents() {
      const { data: room } = await supabase
        .from('rooms')
        .select('events')
        .eq('code', roomCode)
        .maybeSingle()
      if (!cancelled && room && Array.isArray(room.events) && room.events.length >= 24) {
        // So atualiza o estado se a lista realmente mudou (evita re-render a toa,
        // que zeraria as marcacoes da cartela a cada 3s).
        setEvents((prev) =>
          JSON.stringify(prev) === JSON.stringify(room.events) ? prev : room.events,
        )
      }
    }

    async function refreshAll() {
      await Promise.all([refreshPlayers(), refreshEvents()])
    }

    let pollId = null

    if (online) {
      joinOnline()

      // Realtime: escuta mudancas em players e rooms da sala
      const channel = supabase
        .channel(`room:${roomCode}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'players', filter: `room_code=eq.${roomCode}` },
          () => refreshPlayers(),
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'rooms', filter: `code=eq.${roomCode}` },
          (payload) => {
            const next = payload.new?.events
            if (Array.isArray(next) && next.length >= 24) setEvents(next)
          },
        )
        .subscribe((status) => {
          if (!cancelled) setRealtimeOk(status === 'SUBSCRIBED')
        })

      channelRef.current = channel

      // Rede de seguranca: mesmo que o Realtime esteja desligado ou instavel,
      // recarregamos jogadores E acontecimentos a cada 3s, para que todos vejam
      // uns aos outros e recebam as edicoes da lista de acontecimentos.
      // (um refresh extra logo apos entrar, caso o upsert ainda nao tenha
      //  propagado quando a primeira leitura rodou.)
      setTimeout(() => {
        if (!cancelled) refreshAll()
      }, 800)
      pollId = setInterval(() => {
        if (!cancelled) refreshAll()
      }, 3000)
    } else {
      joinOffline()
    }

    return () => {
      cancelled = true
      if (pollId) clearInterval(pollId)
      if (channelRef.current) {
        supabase?.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode, playerName, playerId])

  // ----- Atualiza a marcacao do jogador atual -----
  const updateMarked = useCallback(
    async (markedArray, progress, bingoAt) => {
      // Atualiza localmente na hora (otimista)
      setPlayers((prev) =>
        prev.map((p) =>
          p.id === playerId
            ? { ...p, marked: markedArray, progress, bingo_at: bingoAt ?? p.bingo_at }
            : p,
        ),
      )

      if (!online) return

      const patch = { marked: markedArray, progress }
      if (bingoAt) patch.bingo_at = bingoAt
      await supabase.from('players').update(patch).eq('id', playerId)
    },
    [online, playerId],
  )

  // ----- Salva a lista de acontecimentos editada (compartilhada na sala) -----
  const saveEvents = useCallback(
    async (newEvents) => {
      setEvents(newEvents)
      if (!online) return
      await supabase.from('rooms').update({ events: newEvents }).eq('code', roomCode)
    },
    [online, roomCode],
  )

  // ----- Sai da sala -----
  const leaveRoom = useCallback(async () => {
    if (online) {
      await supabase.from('players').delete().eq('id', playerId)
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [online, playerId])

  return {
    online,
    connected,
    realtimeOk,
    error,
    events,
    players,
    updateMarked,
    saveEvents,
    leaveRoom,
  }
}
