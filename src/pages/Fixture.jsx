import { useParams } from 'react-router-dom'
import { useMemo } from 'react'

import NavBar from '../components/ui/NavBar'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import ErrorMessage from '../components/ui/ErrorMessage'
import FixtureCard from '../components/fixtures/FixtureCard'
import PredictionCard from '../components/predictions/PredictionCard'
import TeamStats from '../components/statistics/TeamStats'
import PlayerList from '../components/players/PlayerList'
import { useFixtureDetail } from '../hooks/useFixtureDetail'
import { usePrediction } from '../hooks/usePrediction'
import { useFixtureStats } from '../hooks/useFixtureStats'
import { useFixturePlayers } from '../hooks/useFixturePlayers'

export default function Fixture() {
  const { fixtureId } = useParams()

  const fixtureState = useFixtureDetail(fixtureId)
  const predictionState = usePrediction(fixtureId)

  const teamIds = useMemo(() => {
    if (!fixtureState.data) return []
    return [fixtureState.data.home.id, fixtureState.data.away.id]
  }, [fixtureState.data])

  const statsState = useFixtureStats(fixtureId, teamIds)
  const playersState = useFixturePlayers(fixtureId, teamIds)

  const loading =
    fixtureState.loading || predictionState.loading || statsState.loading || playersState.loading
  const error = fixtureState.error ?? predictionState.error ?? statsState.error ?? playersState.error

  if (loading) return <LoadingSkeleton />
  if (error) return <ErrorMessage error={error} />

  if (!fixtureState.data) {
    return (
      <>
        <NavBar />
        <main className="p-4 text-center">
          <p className="text-on-surface-variant">No data found for this fixture. Please reload.</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded bg-primary px-4 py-2 text-on-primary"
          >
            Reload
          </button>
        </main>
      </>
    )
  }

  const { home, away } = fixtureState.data

  return (
    <>
      <NavBar />
      <main className="flex flex-col gap-6 p-4 max-w-4xl mx-auto">
        <FixtureCard fixture={fixtureState.data} />

        {predictionState.data && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-on-surface">Prediction</h2>
            <PredictionCard prediction={predictionState.data} />
          </section>
        )}

        {statsState.data && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-on-surface">Statistics</h2>
            <TeamStats homeId={home.id} awayId={away.id} stats={statsState.data} />
          </section>
        )}

        {playersState.data && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-on-surface">Players</h2>
            <PlayerList players={playersState.data} teams={{ home, away }} />
          </section>
        )}
      </main>
    </>
  )
}
