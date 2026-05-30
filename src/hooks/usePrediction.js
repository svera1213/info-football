import { useState, useEffect } from 'react'

import { getFixturePrediction } from '../services/predictionsService'
import { toPredictionData } from '../utils/predictionMapper'

export function usePrediction(fixtureId) {
  const [state, setState] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    if (!fixtureId) {
      setState({ loading: false, data: null, error: null })
      return
    }

    let cancelled = false
    setState({ loading: true, data: null, error: null })

    getFixturePrediction(fixtureId)
      .then((raw) => {
        if (!cancelled) setState({ loading: false, data: toPredictionData(raw), error: null })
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
