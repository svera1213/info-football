export default function ScoreBadge({ home, away }) {
  // TODO: render styled score
  const homeScore = home ?? '-'
  const awayScore = away ?? '-'
  return (
    <span>
      {homeScore} - {awayScore}
    </span>
  )
}
