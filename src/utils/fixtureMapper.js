function formatTime(isoDate) {
  const date = new Date(isoDate)
  return date.toISOString().slice(11, 16)
}

export function toFixtureSummary(raw) {
  if (!raw || !raw.data) return null

  const { fixture = {}, league = {}, teams = {}, goals = {} } = raw.data

  return {
    id: fixture.id ?? null,
    date: fixture.date ?? '',
    time: fixture.date ? formatTime(fixture.date) : '--:--',
    league: {
      id: league.id ?? null,
      name: league.name ?? 'Unknown League',
      logo: league.logo ?? '',
    },
    home: {
      id: teams.home?.id ?? null,
      name: teams.home?.name ?? 'Home Team',
      logo: teams.home?.logo ?? '',
      goals: goals.home ?? null,
    },
    away: {
      id: teams.away?.id ?? null,
      name: teams.away?.name ?? 'Away Team',
      logo: teams.away?.logo ?? '',
      goals: goals.away ?? null,
    },
    status: {
      short: fixture.status?.short ?? 'NS',
      elapsed: fixture.status?.elapsed ?? null,
    },
    goals: {
      home: goals.home ?? null,
      away: goals.away ?? null,
    },
  }
}
