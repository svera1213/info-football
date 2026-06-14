export default function StatBar({ label, homeValue, awayValue }) {
  const hVal = parseFloat(homeValue) || 0
  const aVal = parseFloat(awayValue) || 0
  const total = hVal + aVal
  const homePercent = total === 0 ? 50 : (hVal / total) * 100
  const awayPercent = total === 0 ? 50 : (aVal / total) * 100

  return (
    <div className="mb-4 last:mb-0">
      <div className="mb-1 flex justify-between text-xs font-medium text-on-surface-variant">
        <span>{homeValue}</span>
        <span className="uppercase">{label}</span>
        <span>{awayValue}</span>
      </div>
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-variant">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${homePercent}%` }}
        />
        <div
          className="h-full bg-secondary transition-all duration-500"
          style={{ width: `${awayPercent}%`, marginLeft: 'auto' }}
        />
      </div>
    </div>
  )
}
