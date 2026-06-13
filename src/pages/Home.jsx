import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import NavBar from '../components/ui/NavBar'
import BottomNavBar from '../components/ui/BottomNavBar'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import ErrorMessage from '../components/ui/ErrorMessage'
import FixtureList from '../components/fixtures/FixtureList'
import { useLeague } from '../contexts/LeagueContext'
import { useFixtures } from '../hooks/useFixtures'
import { toFixtureSummary } from '../utils/fixtureMapper'
import { usePrediction } from '../hooks/usePrediction'

export default function Home() {
  const { leagueId } = useLeague()
  const [date] = useState(new Date().toISOString().split('T')[0])
  const navigate = useNavigate()

  const { loading, data, error } = useFixtures(leagueId, date)
  const fixtures = (data ?? []).map(toFixtureSummary).filter(Boolean)
  
  // Use the first fixture as the "trending" one for the sidebar
  const trendingFixtureId = fixtures[0]?.id
  const { data: highlightedPrediction } = usePrediction(trendingFixtureId)

  if (loading) return <LoadingSkeleton />
  if (error) return <ErrorMessage error={error} />

  return (
    <>
      <NavBar />
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-12 md:px-8">
        <section className="md:col-span-8">
          <FixtureList
            fixtures={fixtures}
            onSelect={(fixture) => navigate(`/fixture/${fixture.id}`)}
          />
        </section>

        <aside className="hidden md:col-span-4 md:block">
          <div className="sticky top-24 rounded-xl border border-white/10 bg-surface-container p-4">
            <h2 className="mb-3 font-headline-lg-mobile text-headline-lg-mobile text-on-surface">
              Trending Prediction
            </h2>

            {highlightedPrediction ? (
              <div className="space-y-3">
                <p className="text-sm text-on-surface-variant">{highlightedPrediction.winner.comment}</p>
                <div className="rounded-lg bg-surface-variant p-3">
                  <p className="mb-2 text-sm text-on-surface">Win probability</p>
                  <div className="space-y-1 text-xs text-on-surface-variant">
                    <p>Home: {highlightedPrediction.percent.home}</p>
                    <p>Draw: {highlightedPrediction.percent.draw}</p>
                    <p>Away: {highlightedPrediction.percent.away}</p>
                  </div>
                </div>
                <p className="text-sm text-primary">{highlightedPrediction.advice}</p>
              </div>
            ) : (
              <p className="text-sm text-on-surface-variant">Prediction data unavailable.</p>
            )}
          </div>
        </aside>
      </main>
      <BottomNavBar />
    </>
  )
}
