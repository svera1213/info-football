import StatBar from './StatBar'

export default function TeamStats({ homeId, awayId, stats }) {
  if (!stats || !stats[homeId] || !stats[awayId]) return null

  const homeStats = stats[homeId]
  const awayStats = stats[awayId]

  // Common statistics types to display
  const statTypes = [
    'Shots on Goal',
    'Total Shots',
    'Possession',
    'Passes %',
    'Corner Kicks',
    'Offsides',
    'Fouls',
    'Yellow Cards',
  ]

  return (
    <div className="rounded-lg border border-white/10 bg-surface-container p-4">
      {statTypes.map((type) => (
        <StatBar
          key={type}
          label={type}
          homeValue={homeStats[type] ?? '0'}
          awayValue={awayStats[type] ?? '0'}
        />
      ))}
    </div>
  )
}
