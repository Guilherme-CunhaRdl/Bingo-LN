import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

// Gerencia as previsoes ("O Profeta") e os votos da sala.
// Votos sao genericos: servem p/ previsoes (yes/no) e p/ os Awards depois.
export function usePredictions({ roomCode, playerId, playerName }) {
  const [predictions, setPredictions] = useState([])
  const [votes, setVotes] = useState([])
  const online = isSupabaseConfigured
  const channelRef = useRef(null)

  useEffect(() => {
    if (!roomCode || !online) return
    let cancelled = false

    async function refresh() {
      const [{ data: preds }, { data: vts }] = await Promise.all([
        supabase.from('predictions').select('*').eq('room_code', roomCode).order('created_at'),
        supabase.from('votes').select('*').eq('room_code', roomCode),
      ])
      if (cancelled) return
      if (preds) setPredictions(preds)
      if (vts) setVotes(vts)
    }

    refresh()

    const channel = supabase
      .channel(`prophet:${roomCode}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'predictions', filter: `room_code=eq.${roomCode}` },
        () => refresh(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'votes', filter: `room_code=eq.${roomCode}` },
        () => refresh(),
      )
      .subscribe()
    channelRef.current = channel

    const pollId = setInterval(refresh, 3000)

    return () => {
      cancelled = true
      clearInterval(pollId)
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [roomCode, online])

  // Adiciona uma previsao (limite de 3 por jogador e checado na UI)
  const addPrediction = useCallback(
    async (text) => {
      const t = text.trim()
      if (!t) return
      const optimistic = {
        id: `tmp-${Date.now()}`,
        room_code: roomCode,
        player_id: playerId,
        player_name: playerName,
        text: t,
      }
      setPredictions((prev) => [...prev, optimistic])
      if (!online) return
      await supabase.from('predictions').insert({
        room_code: roomCode,
        player_id: playerId,
        player_name: playerName,
        text: t,
      })
    },
    [online, roomCode, playerId, playerName],
  )

  const removePrediction = useCallback(
    async (id) => {
      setPredictions((prev) => prev.filter((p) => p.id !== id))
      if (!online || String(id).startsWith('tmp-')) return
      await supabase.from('predictions').delete().eq('id', id)
    },
    [online],
  )

  // Vota em um alvo (previsao ou premio). Troca o voto se ja votou (upsert).
  const castVote = useCallback(
    async (targetType, targetId, value) => {
      setVotes((prev) => {
        const without = prev.filter(
          (v) =>
            !(
              v.voter_id === playerId &&
              v.target_type === targetType &&
              v.target_id === targetId
            ),
        )
        return [...without, { voter_id: playerId, target_type: targetType, target_id: targetId, value }]
      })
      if (!online) return
      await supabase.from('votes').upsert(
        {
          room_code: roomCode,
          voter_id: playerId,
          target_type: targetType,
          target_id: String(targetId),
          value: String(value),
        },
        { onConflict: 'room_code,voter_id,target_type,target_id' },
      )
    },
    [online, roomCode, playerId],
  )

  return { predictions, votes, addPrediction, removePrediction, castVote }
}
