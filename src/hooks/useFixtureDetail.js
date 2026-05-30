import { useState, useEffect } from 'react'

import { getFixtureById } from '../services/fixturesService'

export function useFixtureDetail(fixtureId) {
  const [state, setState] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    if (!fixtureId) {
      setState({ loading: false, data: null, error: null })
      return
    }

    let cancelled = false
    setState({ loading: true, data: null, error: null })

    getFixtureById(fixtureId)
      .then((data) => {
        if (!cancelled) setState({ loading: false, data, error: null })
      })
      .catch((error) => {
        if (!cancelled) setState({ loading: false, data: null, error })
      })

    return () => {
      cancelled = true
    }
  }, [fixtureId])

  return state
}
