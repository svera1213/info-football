import { Link, useLocation } from 'react-router-dom'
import clsx from 'clsx'

const TABS = [
  { to: '/', label: 'Matches', icon: 'sports_soccer', id: 'matches' },
]

export default function BottomNavBar() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 z-40 flex h-[72px] w-full items-center justify-around border-t border-white/10 bg-surface/80 px-4 backdrop-blur-xl md:hidden">
      {TABS.map((tab) => {
        const isActive = location.pathname === tab.to
        return (
          <Link
            key={tab.id}
            to={tab.to}
            className={clsx(
              'flex flex-col items-center justify-center rounded-xl px-4 py-1 text-on-surface-variant transition-colors',
              isActive && 'bg-primary-container text-on-primary-container'
            )}
          >
            <span className="material-symbols-outlined text-[22px]">{tab.icon}</span>
            <span className="font-label-caps text-label-caps">{tab.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
