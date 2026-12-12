import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Code2, Menu, Moon, Sun, X } from 'lucide-react'
import { useTheme } from '../../theme/ThemeContext'
import BrandMark from '../layout/BrandMark'
import Button from '../ui/Button'

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#pipeline' },
  { label: 'Metrics', href: '#stats' },
  { label: 'Quickstart', href: '#quickstart' },
]

export function LandingNavbar() {
  const { theme, toggleTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a href="#top" className="focus-visible:rounded-xl">
          <BrandMark />
        </a>

        <nav className="hidden md:flex items-center gap-6" aria-label="Landing navigation">
          {NAV_LINKS.map(link => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-medium text-fg-secondary hover:text-fg transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl text-fg-secondary hover:text-fg bg-[var(--bg-glass)] hover:bg-[var(--bg-glass-hover)] border border-[var(--border-subtle)] transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-brand-500" aria-hidden="true" />
            )}
          </button>

          <a
            href="https://github.com/pavaner2007/CortexGateway"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Cortex Gateway on GitHub"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-medium text-fg-secondary hover:text-fg bg-[var(--bg-glass)] hover:bg-[var(--bg-glass-hover)] border border-[var(--border-subtle)] transition-colors"
          >
            <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>

          <Link to="/dashboard" className="hidden sm:inline-flex">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              Open Dashboard
            </Button>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(prev => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl text-fg-secondary hover:text-fg bg-[var(--bg-glass)] border border-[var(--border-subtle)]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border-subtle)] px-4 py-4 space-y-3 bg-[var(--bg-surface-solid)]">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl text-sm font-medium text-fg-secondary hover:text-fg hover:bg-[var(--bg-glass-hover)]"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <a
              href="https://github.com/pavaner2007/CortexGateway"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl text-xs font-medium text-fg border border-[var(--border-subtle)]"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              GitHub
            </a>
            <Link to="/dashboard" className="flex-1" onClick={() => setMobileOpen(false)}>
              <Button variant="primary" size="sm" className="w-full">
                Open Dashboard
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default LandingNavbar
