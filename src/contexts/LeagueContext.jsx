import { createContext, useContext, useState } from 'react'

const LeagueContext = createContext(null)

export function useLeague() {
  const ctx = useContext(LeagueContext)
  if (!ctx) throw new Error('useLeague must be used within LeagueProvider')
  return ctx
}

export function LeagueProvider({ children }) {
  // Default league is resolved in a dedicated design session; null = not yet selected
  const [leagueId, setLeagueId] = useState(null)

  return (
    <LeagueContext.Provider value={{ leagueId, setLeagueId }}>
      {children}
    </LeagueContext.Provider>
  )
}
