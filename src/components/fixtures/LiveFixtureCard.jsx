import ScoreBadge from './ScoreBadge'
import StatusBadge from './StatusBadge'
import defaultTeamLogo from '../../assets/default-team-logo.svg'

function applyDefaultLogo(event) {
  event.currentTarget.onerror = null
  event.currentTarget.src = defaultTeamLogo
}

export default function LiveFixtureCard({ fixture, onClick }) {
  const { home, away, status, league } = fixture

  return (
    <article
      role="button"
      onClick={onClick}
      className="min-w-[280px] cursor-pointer rounded-xl border border-white/10 bg-surface-container p-4 transition hover:border-white/20"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="font-label-caps text-label-caps text-on-surface-variant truncate max-w-[150px]">
          {league.name}
        </span>
        <div className="flex items-center gap-2">
          {status.elapsed && (
            <span className="font-label-caps text-label-caps text-error animate-pulse">
              {status.elapsed}'
            </span>
          )}
          <StatusBadge status={status.short} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-1 flex-col items-center gap-2 min-w-0">
          <img
            src={home.logo || defaultTeamLogo}
            alt={home.name}
            onError={applyDefaultLogo}
            className="h-10 w-10 rounded-full border border-white/10 bg-surface-variant object-cover"
          />
          <span className="text-xs font-medium text-on-surface truncate w-full text-center">{home.name}</span>
        </div>

        <ScoreBadge home={home.goals} away={away.goals} />

        <div className="flex flex-1 flex-col items-center gap-2 min-w-0">
          <img
            src={away.logo || defaultTeamLogo}
            alt={away.name}
            onError={applyDefaultLogo}
            className="h-10 w-10 rounded-full border border-white/10 bg-surface-variant object-cover"
          />
          <span className="text-xs font-medium text-on-surface truncate w-full text-center">{away.name}</span>
        </div>
      </div>
    </article>
  )
}
