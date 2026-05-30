import { useState, useEffect } from 'react'

import { getFixtures } from '../services/fixturesService'

export function useFixtures(leagueId, date) {
  const [state, setState] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    if (!leagueId || !date) {
      setState({ loading: false, data: null, error: null })
      return
    }

    let cancelled = false
    setState({ loading: true, data: null, error: null })

    getFixtures({ leagueId, date })
      .then((data) => {
        if (!cancelled) setState({ loading: false, data, error: null })
      })
      .catch((error) => {
        if (!cancelled) setState({ loading: false, data: null, error })
      })

    return () => {
      cancelled = true
    }
  }, [leagueId, date])

  return state
}
