import { useState, useEffect } from 'react'

import { getFixtureById } from '../services/fixturesService'
import { toFixtureSummary } from '../utils/fixtureMapper'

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
      .then((raw) => {
        if (!cancelled) {
          const mapped = toFixtureSummary(raw)
          setState({ loading: false, data: mapped, error: null })
        }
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
