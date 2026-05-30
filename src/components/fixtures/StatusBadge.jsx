// Status color tokens are defined in tailwind.config.js — never hardcode colors in components
// Usage: bg-status-live (red), bg-status-finished (gray), bg-status-upcoming (blue)
const STATUS_CLASS = {
  LIVE: 'bg-status-live',
  '1H': 'bg-status-live',
  '2H': 'bg-status-live',
  ET: 'bg-status-live',
  FT: 'bg-status-finished',
  AET: 'bg-status-finished',
  PEN: 'bg-status-finished',
  NS: 'bg-status-upcoming',
  TBD: 'bg-status-upcoming',
}

export default function StatusBadge({ status }) {
  const colorClass = STATUS_CLASS[status] ?? 'bg-status-upcoming'
  // TODO: render styled badge
  return <span className={colorClass}>{status}</span>
}
