import { Link } from 'react-router-dom'
import { ThemeToggle } from '@/design/components'
import { env } from '@/config/env'
import { DOMAIN } from '@/content/portfolio'

type NavItem = { href: string; label: string }

export function SiteHeader({ nav = [] }: { nav?: NavItem[] }) {
  return (
    <header className="hl-header">
      <Link to="/" className="hl-header__brand">
        {env.appName}@{DOMAIN}:~$
      </Link>
      <nav className="hl-nav" aria-label="Główna nawigacja">
        {nav.map((n) => (
          <a key={n.href} href={n.href}>
            {n.label}
          </a>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  )
}
