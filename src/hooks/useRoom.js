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
      const { data } = await supabase
        .from('players')
        .select('*')
        .eq('room_code', roomCode)
        .order('created_at', { ascending: true })
      if (!cancelled && data) setPlayers(data)
    }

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
        .subscribe()

      channelRef.current = channel
    } else {
      joinOffline()
    }

    return () => {
      cancelled = true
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
    error,
    events,
    players,
    updateMarked,
    saveEvents,
    leaveRoom,
  }
}
