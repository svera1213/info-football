import FixtureCard from './FixtureCard'
import LiveFixtureCard from './LiveFixtureCard'
import { isLiveStatus } from '../../utils/fixtureStatus'

export default function FixtureList({ fixtures, onSelect }) {
  const liveFixtures = fixtures.filter((fixture) => isLiveStatus(fixture.status.short))

  const nonLiveFixtures = fixtures.filter(
    (fixture) => !isLiveStatus(fixture.status.short)
  )

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-lg font-semibold text-on-surface">Live Now</h2>
        <div className="min-h-[180px] rounded-xl border border-white/10 bg-surface-container p-3">
          {liveFixtures.length === 0 ? (
            <div className="flex h-full min-h-[156px] items-center justify-center text-sm text-on-surface-variant">
              No live matches at the moment
            </div>
          ) : (
            <ul className="hide-scrollbar flex gap-3 overflow-x-auto">
              {liveFixtures.map((fixture) => (
                <li key={fixture.id} className="min-w-[280px]">
                  <LiveFixtureCard fixture={fixture} onClick={() => onSelect(fixture)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-on-surface">Upcoming Fixtures</h2>
        <ul className="space-y-2">
          {nonLiveFixtures.map((fixture) => (
            <li key={fixture.id}>
              <FixtureCard fixture={fixture} onClick={() => onSelect(fixture)} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
