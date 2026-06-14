import defaultTeamLogo from '../../assets/default-team-logo.svg'

export default function PlayerRow({ player }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-white/10 bg-surface-container p-3">
      <div className="flex items-center gap-3">
        <img
          src={player.photo || defaultTeamLogo}
          alt={player.name}
          className="h-10 w-10 rounded-full border border-white/10 bg-surface-variant object-cover"
        />
        <div>
          <p className="text-sm font-medium text-on-surface">{player.name}</p>
          <div className="flex items-center gap-2">
            {player.goals > 0 && (
              <span className="text-[10px] font-bold text-primary">⚽ {player.goals}</span>
            )}
            {player.cards.yellow > 0 && (
              <span className="text-[10px] font-bold text-yellow-500">🟨 {player.cards.yellow}</span>
            )}
            {player.cards.red > 0 && (
              <span className="text-[10px] font-bold text-red-500">🟥 {player.cards.red}</span>
            )}
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className={`text-sm font-bold ${getRatingColor(player.rating)}`}>
          {player.rating || 'N/A'}
        </div>
        <p className="text-[10px] text-on-surface-variant uppercase">Rating</p>
      </div>
    </div>
  )
}

function getRatingColor(rating) {
  const r = parseFloat(rating)
  if (!r) return 'text-on-surface-variant'
  if (r >= 7.5) return 'text-green-500'
  if (r >= 6.5) return 'text-primary'
  return 'text-on-surface-variant'
}
