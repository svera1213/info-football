import { useState, useEffect } from 'react'

import { getFixtures, getFixtureById } from '../services/fixturesService'

export function useFixtures() {
  const [state, setState] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    let cancelled = false
    setState({ loading: true, data: null, error: null })

    async function loadFixtures() {
      try {
        const fixtures = await getFixtures()
        
        if (!cancelled) {
          // Filter out nulls if any and set state
          setState({ loading: false, data: fixtures.filter(Boolean), error: null })
        }
      } catch (error) {
        if (!cancelled) setState({ loading: false, data: null, error })
      }
    }

    loadFixtures()

    return () => {
      cancelled = true
    }
  }, [])

  return state
}
