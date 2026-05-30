import { useParams } from 'react-router-dom'

import NavBar from '../components/ui/NavBar'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import ErrorMessage from '../components/ui/ErrorMessage'
import PredictionCard from '../components/predictions/PredictionCard'
import { useFixtureDetail } from '../hooks/useFixtureDetail'
import { usePrediction } from '../hooks/usePrediction'

export default function Fixture() {
  const { fixtureId } = useParams()

  const fixtureState = useFixtureDetail(fixtureId)
  const predictionState = usePrediction(fixtureId)

  const loading = fixtureState.loading || predictionState.loading
  const error = fixtureState.error ?? predictionState.error

  if (loading) return <LoadingSkeleton />
  if (error) return <ErrorMessage error={error} />
  return (
    <>
      <NavBar />
      <main>
        {/* TODO: render FixtureDetail stats and player stats */}
        {predictionState.data && <PredictionCard prediction={predictionState.data} />}
      </main>
    </>
  )
}
