import { useState, useEffect } from 'react'

import { getFixturePlayers } from '../services/playersService'
import { toPlayerStats } from '../utils/playerMapper'

export function useFixturePlayers(fixtureId, teamIds) {
  const [state, setState] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    if (!fixtureId || !teamIds || teamIds.length === 0) {
      setState({ loading: false, data: null, error: null })
      return
    }

    let cancelled = false
    setState({ loading: true, data: null, error: null })

    getFixturePlayers(fixtureId, teamIds)
      .then((raw) => {
        if (!cancelled) {
          const mapped = toPlayerStats(raw)
          setState({ loading: false, data: mapped, error: null })
        }
      })
      .catch((error) => {
        if (!cancelled) setState({ loading: false, data: null, error })
      })

    return () => {
      cancelled = true
    }
  }, [fixtureId, teamIds.join(',')])

  return state
}
