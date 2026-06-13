import ScoreBadge from './ScoreBadge'
import StatusBadge from './StatusBadge'
import defaultTeamLogo from '../../assets/default-team-logo.svg'

function applyDefaultLogo(event) {
  event.currentTarget.onerror = null
  event.currentTarget.src = defaultTeamLogo
}

export default function FixtureCard({ fixture, onClick }) {
  const { home, away, status } = fixture

  return (
    <div
      role="button"
      onClick={onClick}
      className="cursor-pointer rounded-lg border border-white/10 bg-surface-container px-4 py-3 transition hover:border-white/20 hover:bg-surface-container-high"
    >
      <div className="mb-3 flex items-center justify-between">
        <StatusBadge status={status.short} />
        <ScoreBadge home={home.goals} away={away.goals} />
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <img
            src={home.logo || defaultTeamLogo}
            alt={home.name}
            onError={applyDefaultLogo}
            className="h-8 w-8 rounded-full border border-white/10 bg-surface-variant object-cover"
          />
          <span className="truncate text-sm font-medium text-on-surface">{home.name}</span>
        </div>

        <span className="text-xs text-on-surface-variant">vs</span>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <span className="truncate text-sm font-medium text-on-surface">{away.name}</span>
          <img
            src={away.logo || defaultTeamLogo}
            alt={away.name}
            onError={applyDefaultLogo}
            className="h-8 w-8 rounded-full border border-white/10 bg-surface-variant object-cover"
          />
        </div>
      </div>
    </div>
  )
}
