export default function ScoreBadge({ home, away }) {
  const homeScore = home ?? '-'
  const awayScore = away ?? '-'
  return (
    <span className="rounded bg-surface-variant px-2 py-1 font-label-caps text-label-caps text-on-surface">
      {homeScore} - {awayScore}
    </span>
  )
}
