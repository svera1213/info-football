import { useState, useEffect } from 'react'

import { getFixtureStatistics } from '../services/statisticsService'
import { toTeamStats } from '../utils/statisticsMapper'

export function useFixtureStats(fixtureId, teamIds) {
  const [state, setState] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    if (!fixtureId || !teamIds || teamIds.length === 0) {
      setState({ loading: false, data: null, error: null })
      return
    }

    let cancelled = false
    setState({ loading: true, data: null, error: null })

    getFixtureStatistics(fixtureId, teamIds)
      .then((raw) => {
        if (!cancelled) {
          const mapped = toTeamStats(raw)
          setState({ loading: false, data: mapped, error: null })
        }
      })
      .catch((error) => {
        if (!cancelled) setState({ loading: false, data: null, error })
      })

    return () => {
      cancelled = true
    }
  }, [fixtureId, teamIds.join(',')]) // Stable primitive dependency instead of array reference or stringify

  return state
}
