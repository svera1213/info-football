import { Link, useLocation } from 'react-router-dom'

const LINKS = [
  { to: '/', label: 'Matches', id: 'matches' },
]

export default function NavBar() {
  const location = useLocation()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-surface-container/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
        <div className="font-headline-lg-mobile text-headline-lg-mobile text-primary md:font-headline-lg md:text-headline-lg">
          InfoFootball
        </div>

        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((link) => {
            const isActive = location.pathname === link.to
            return (
              <Link
                key={link.id}
                to={link.to}
                className={[
                  'font-label-caps text-label-caps transition-colors',
                  isActive ? 'border-b border-primary text-primary' : 'text-on-surface-variant hover:text-on-surface',
                ].join(' ')}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-3 text-on-surface-variant">
          <button type="button" className="rounded-full p-2 transition hover:bg-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined">search</span>
          </button>
          <button type="button" className="relative rounded-full p-2 transition hover:bg-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-error" />
          </button>
        </div>
      </div>
    </header>
  )
}
