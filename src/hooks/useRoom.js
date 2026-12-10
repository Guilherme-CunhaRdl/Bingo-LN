import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { DEFAULT_EVENTS } from '../data/defaultEvents'
import { DEFAULT_FRIEND_EVENTS } from '../data/defaultFriendEvents'
import { DEFAULT_VOTE_AWARDS } from '../data/defaultAwards'

// Hook que gerencia uma sala de bingo: jogadores, acontecimentos (TGA e Amigos),
// a fase da partida e a sincronizacao.
//
// Se o Supabase estiver configurado funciona em tempo real; senao, modo offline.
export function useRoom({ roomCode, playerName, playerId }) {
  const [events, setEvents] = useState(DEFAULT_EVENTS)
  const [friendEvents, setFriendEvents] = useState(DEFAULT_FRIEND_EVENTS)
  const [phase, setPhase] = useState('prophet') // prophet | playing | voting | awards
  const [predictionsLocked, setPredictionsLocked] = useState(false)
  const [awardCategories, setAwardCategories] = useState(DEFAULT_VOTE_AWARDS)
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

    function pickList(list, fallback) {
      return Array.isArray(list) && list.length >= 24 ? list : fallback
    }

    async function joinOffline() {
      setEvents(DEFAULT_EVENTS)
      setFriendEvents(DEFAULT_FRIEND_EVENTS)
      setPlayers([
        {
          id: playerId,
          name: playerName,
          marked: [],
          bingo_at: null,
          progress: 0,
          friend_marked: [],
          friend_bingo_at: null,
          friend_progress: 0,
          stats: {},
        },
      ])
      setConnected(true)
    }

    async function joinOnline() {
      try {
        const { data: room } = await supabase
          .from('rooms')
          .select('*')
          .eq('code', roomCode)
          .maybeSingle()

        if (!room) {
          await supabase.from('rooms').insert({
            code: roomCode,
            events: DEFAULT_EVENTS,
            friend_events: DEFAULT_FRIEND_EVENTS,
            award_categories: DEFAULT_VOTE_AWARDS,
            phase: 'prophet',
          })
          setEvents(DEFAULT_EVENTS)
          setFriendEvents(DEFAULT_FRIEND_EVENTS)
          setAwardCategories(DEFAULT_VOTE_AWARDS)
          setPhase('prophet')
          setPredictionsLocked(false)
        } else {
          setEvents(pickList(room.events, DEFAULT_EVENTS))
          setFriendEvents(pickList(room.friend_events, DEFAULT_FRIEND_EVENTS))
          setAwardCategories(
            Array.isArray(room.award_categories) && room.award_categories.length
              ? room.award_categories
              : DEFAULT_VOTE_AWARDS,
          )
          setPhase(room.phase || 'playing')
          setPredictionsLocked(Boolean(room.predictions_locked))
        }

        await supabase.from('players').upsert(
          { id: playerId, room_code: roomCode, name: playerName },
          { onConflict: 'room_code,name' },
        )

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
        // Preserva as marcacoes locais do PROPRIO jogador (evita "piscar").
        setPlayers((prev) => {
          const mine = prev.find((p) => p.id === playerId)
          return data.map((p) =>
            p.id === playerId && mine
              ? { ...p, marked: mine.marked, friend_marked: mine.friend_marked }
              : p,
          )
        })
      }
    }

    async function refreshRoom() {
      const { data: room } = await supabase
        .from('rooms')
        .select('events, friend_events, phase, predictions_locked, award_categories')
        .eq('code', roomCode)
        .maybeSingle()
      if (cancelled || !room) return
      const nextEvents = pickList(room.events, DEFAULT_EVENTS)
      const nextFriend = pickList(room.friend_events, DEFAULT_FRIEND_EVENTS)
      const nextAwards =
        Array.isArray(room.award_categories) && room.award_categories.length
          ? room.award_categories
          : DEFAULT_VOTE_AWARDS
      setEvents((prev) =>
        JSON.stringify(prev) === JSON.stringify(nextEvents) ? prev : nextEvents,
      )
      setFriendEvents((prev) =>
        JSON.stringify(prev) === JSON.stringify(nextFriend) ? prev : nextFriend,
      )
      setAwardCategories((prev) =>
        JSON.stringify(prev) === JSON.stringify(nextAwards) ? prev : nextAwards,
      )
      setPhase((prev) => (prev === room.phase ? prev : room.phase || 'playing'))
      setPredictionsLocked(Boolean(room.predictions_locked))
    }

    async function refreshAll() {
      await Promise.all([refreshPlayers(), refreshRoom()])
    }

    let pollId = null

    if (online) {
      joinOnline()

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
          () => refreshRoom(),
        )
        .subscribe((status) => {
          if (!cancelled) setRealtimeOk(status === 'SUBSCRIBED')
        })

      channelRef.current = channel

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

  // ----- Atualiza a marcacao do jogador atual, numa das cartelas -----
  // board: 'tga' (cartela principal) ou 'friends' (bingo dos amigos)
  const updateMarked = useCallback(
    async (board, markedArray, progress, bingoAt) => {
      const isFriends = board === 'friends'
      const markedKey = isFriends ? 'friend_marked' : 'marked'
      const progressKey = isFriends ? 'friend_progress' : 'progress'
      const bingoKey = isFriends ? 'friend_bingo_at' : 'bingo_at'

      setPlayers((prev) =>
        prev.map((p) =>
          p.id === playerId
            ? {
                ...p,
                [markedKey]: markedArray,
                [progressKey]: progress,
                [bingoKey]: bingoAt ?? p[bingoKey],
              }
            : p,
        ),
      )

      if (!online) return

      const patch = { [markedKey]: markedArray, [progressKey]: progress }
      if (bingoAt) patch[bingoKey] = bingoAt
      await supabase.from('players').update(patch).eq('id', playerId)
    },
    [online, playerId],
  )

  // ----- Incrementa uma estatistica livre do jogador (p/ Wrapped/Awards) -----
  const bumpStat = useCallback(
    async (key, by = 1) => {
      let nextStats = {}
      setPlayers((prev) =>
        prev.map((p) => {
          if (p.id !== playerId) return p
          nextStats = { ...(p.stats || {}), [key]: ((p.stats || {})[key] || 0) + by }
          return { ...p, stats: nextStats }
        }),
      )
      if (!online) return
      await supabase.from('players').update({ stats: nextStats }).eq('id', playerId)
    },
    [online, playerId],
  )

  // ----- Salva listas de acontecimentos (compartilhadas na sala) -----
  const saveEvents = useCallback(
    async (newEvents) => {
      setEvents(newEvents)
      if (!online) return
      await supabase.from('rooms').update({ events: newEvents }).eq('code', roomCode)
    },
    [online, roomCode],
  )

  const saveFriendEvents = useCallback(
    async (newEvents) => {
      setFriendEvents(newEvents)
      if (!online) return
      await supabase.from('rooms').update({ friend_events: newEvents }).eq('code', roomCode)
    },
    [online, roomCode],
  )

  const saveAwardCategories = useCallback(
    async (newCats) => {
      setAwardCategories(newCats)
      if (!online) return
      await supabase
        .from('rooms')
        .update({ award_categories: newCats })
        .eq('code', roomCode)
    },
    [online, roomCode],
  )

  // ----- Muda a fase da partida (prophet -> playing -> voting -> awards) -----
  const setRoomPhase = useCallback(
    async (newPhase) => {
      setPhase(newPhase)
      if (!online) return
      await supabase.from('rooms').update({ phase: newPhase }).eq('code', roomCode)
    },
    [online, roomCode],
  )

  // ----- Trava as previsoes e comeca o jogo (qualquer um pode clicar) -----
  const lockPredictionsAndStart = useCallback(async () => {
    setPredictionsLocked(true)
    setPhase('playing')
    if (!online) return
    await supabase
      .from('rooms')
      .update({ predictions_locked: true, phase: 'playing' })
      .eq('code', roomCode)
  }, [online, roomCode])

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
    friendEvents,
    phase,
    predictionsLocked,
    awardCategories,
    players,
    updateMarked,
    bumpStat,
    saveEvents,
    saveFriendEvents,
    saveAwardCategories,
    setRoomPhase,
    lockPredictionsAndStart,
    leaveRoom,
  }
}
