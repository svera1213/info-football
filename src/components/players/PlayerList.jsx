import PlayerRow from './PlayerRow'

export default function PlayerList({ players, teams = {} }) {
  if (!players || players.length === 0) return null

  // If we have team info, we can group them
  const homePlayers = players.filter((p) => p.teamId === teams.home?.id)
  const awayPlayers = players.filter((p) => p.teamId === teams.away?.id)

  if (homePlayers.length > 0 && awayPlayers.length > 0) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h3 className="mb-2 text-sm font-bold text-on-surface-variant uppercase tracking-wider">
            {teams.home.name}
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {homePlayers.map((player) => (
              <PlayerRow key={player.id} player={player} />
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-bold text-on-surface-variant uppercase tracking-wider">
            {teams.away.name}
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {awayPlayers.map((player) => (
              <PlayerRow key={player.id} player={player} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {players.map((player) => (
        <PlayerRow key={player.id} player={player} />
      ))}
    </div>
  )
}
