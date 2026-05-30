import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import NavBar from '../components/ui/NavBar'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import ErrorMessage from '../components/ui/ErrorMessage'
import FixtureList from '../components/fixtures/FixtureList'
import { useLeague } from '../contexts/LeagueContext'
import { useFixtures } from '../hooks/useFixtures'

export default function Home() {
  const { leagueId } = useLeague()
  // Date is local to Home — only this page uses it
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const navigate = useNavigate()

  const { loading, data, error } = useFixtures(leagueId, date)

  if (loading) return <LoadingSkeleton />
  if (error) return <ErrorMessage error={error} />
  return (
    <>
      <NavBar />
      <main>
        <FixtureList
          fixtures={data ?? []}
          onSelect={(fixture) => navigate(`/fixture/${fixture.id}`)}
        />
      </main>
    </>
  )
}
