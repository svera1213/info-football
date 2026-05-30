import ScoreBadge from './ScoreBadge'
import StatusBadge from './StatusBadge'

export default function FixtureCard({ fixture, onClick }) {
  // TODO: render full fixture card layout
  return (
    <div role="button" onClick={onClick}>
      <StatusBadge status={fixture.status} />
      <ScoreBadge home={fixture.home.goals} away={fixture.away.goals} />
    </div>
  )
}
