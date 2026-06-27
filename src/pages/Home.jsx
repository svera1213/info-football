import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import NavBar from '../components/ui/NavBar'
import BottomNavBar from '../components/ui/BottomNavBar'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import ErrorMessage from '../components/ui/ErrorMessage'
import FixtureList from '../components/fixtures/FixtureList'
import { useFixtures } from '../hooks/useFixtures'
import { toFixtureSummary } from '../utils/fixtureMapper'
import { usePrediction } from '../hooks/usePrediction'

const PAGE_SIZE = 10

export default function Home() {
  const navigate = useNavigate()
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  const { loading, data, error } = useFixtures()

  // Prepare fixtures with mappers and extensible filtering
  const allFixtures = useMemo(() => {
    if (!data) return []
    
    const applyFilters = (items) => {
      return items
    }

    return applyFilters(data)
      .map(toFixtureSummary)
      .filter(Boolean)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [data])

  const paginatedFixtures = allFixtures.slice(0, visibleCount)
  const hasMore = visibleCount < allFixtures.length

  const trendingFixtureId = allFixtures[0]?.id
  const { data: highlightedPrediction } = usePrediction(trendingFixtureId)

  const handleLoadMore = () => {
    setIsLoadingMore(true)
    // Simulate a brief delay for better UX feedback, even if data is in memory
    setTimeout(() => {
      setVisibleCount((prev) => prev + PAGE_SIZE)
      setIsLoadingMore(false)
    }, 400)
  }

  if (loading) return <LoadingSkeleton />
  if (error) return <ErrorMessage error={error} />

  return (
    <>
      <NavBar />
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-12 md:px-8">
        <section className="md:col-span-8">
          <FixtureList
            fixtures={paginatedFixtures}
            onSelect={(fixture) => navigate(`/fixture/${fixture.id}`)}
          />
          
          {hasMore && (
            <div className="mt-8 flex justify-center pb-8">
              <button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="inline-flex min-w-[140px] items-center justify-center rounded-full bg-primary px-8 py-2.5 text-sm font-medium text-on-primary transition hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface disabled:opacity-70"
              >
                {isLoadingMore ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-on-primary border-t-transparent" />
                ) : (
                  'Load More'
                )}
              </button>
            </div>
          )}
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
