import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import {
  ChevronDown,
  Copy,
  KeyRound,
  LogOut,
  Menu,
  Moon,
  Search,
  Shield,
  Sun,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../../auth/AuthContext'
import { useTheme } from '../../theme/ThemeContext'
import { useHealth } from '../../hooks/useHealth'
import LiveIndicator from '../ui/LiveIndicator'
import Tooltip from '../ui/Tooltip'

export interface TopBarProps {
  title: string
  subtitle?: string
  action?: ReactNode
  onOpenMobileNav: () => void
  onOpenCommandPalette: () => void
}

export function TopBar({
  title,
  subtitle,
  action,
  onOpenMobileNav,
  onOpenCommandPalette,
}: TopBarProps) {
  const { session, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const healthQuery = useHealth()

  const liveStatus: 'healthy' | 'degraded' | 'error' | 'loading' = healthQuery.isLoading
    ? 'loading'
    : healthQuery.isError
      ? 'error'
      : healthQuery.data?.status === 'healthy'
        ? 'healthy'
        : 'degraded'

  const liveLabel =
    liveStatus === 'healthy'
      ? 'Gateway Healthy'
      : liveStatus === 'degraded'
        ? 'Degraded'
        : liveStatus === 'error'
          ? 'Offline'
          : 'Checking…'

  async function handleCopy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      toast.success(`${label} copied`)
    } catch {
      toast.error(`Could not copy ${label}`)
    }
  }

  function handleLogout() {
    logout()
    toast.success('Signed out')
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-20 flex-shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-3.5 border-b border-[var(--border-subtle)] glass-panel">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl text-fg-secondary hover:text-fg hover:bg-[var(--bg-glass-hover)] border border-[var(--border-subtle)] transition-colors"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold text-fg tracking-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-fg-muted mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        {action && <div className="hidden sm:block">{action}</div>}

        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Open command palette"
          className="inline-flex items-center gap-2 h-9 px-3 rounded-xl text-xs text-fg-muted bg-[var(--bg-glass)] hover:bg-[var(--bg-glass-hover)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden md:inline">Search…</span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded bg-[var(--bg-input)] border border-[var(--border-subtle)]">
            ⌘K
          </kbd>
        </button>

        <div className="hidden xl:block">
          <LiveIndicator status={liveStatus} label={liveLabel} />
        </div>

        <Tooltip content={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          <button
            type="button"
            id="theme-toggle-button"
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
        </Tooltip>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              id="user-menu-trigger"
              aria-label="Account and API key menu"
              className="inline-flex items-center gap-2 h-9 pl-2 pr-2.5 rounded-xl bg-[var(--bg-glass)] hover:bg-[var(--bg-glass-hover)] border border-[var(--border-subtle)] transition-colors"
            >
              <span className="w-6 h-6 rounded-lg bg-brand-500/20 text-brand-400 flex items-center justify-center">
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline text-xs font-medium text-fg capitalize">
                {session?.role ?? 'admin'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-fg-muted" aria-hidden="true" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className="z-50 w-64 rounded-2xl p-2 bg-[var(--bg-surface-solid)] border border-[var(--border-strong)] shadow-2xl animate-slide-up"
            >
              <div className="px-2.5 py-2 border-b border-[var(--border-subtle)] mb-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-fg capitalize">
                    {session?.role ?? 'admin'} session
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded-full">
                    active
                  </span>
                </div>
                {session?.organization_id && (
                  <p className="text-[11px] font-mono text-fg-muted mt-1 truncate">
                    Org: {session.organization_id}
                  </p>
                )}
                {session?.api_key_id && (
                  <p className="text-[11px] font-mono text-fg-muted truncate">
                    Key ID: {session.api_key_id.slice(0, 12)}…
                  </p>
                )}
              </div>

              {session?.organization_id && (
                <DropdownMenu.Item
                  onSelect={() => void handleCopy(session.organization_id, 'Organization ID')}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs text-fg-secondary hover:text-fg hover:bg-[var(--bg-glass-hover)] cursor-pointer outline-none"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Organization ID
                </DropdownMenu.Item>
              )}

              {session?.team_id && (
                <DropdownMenu.Item
                  onSelect={() => navigate(`/teams/${session.team_id}`)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs text-fg-secondary hover:text-fg hover:bg-[var(--bg-glass-hover)] cursor-pointer outline-none"
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  My Team & Keys
                </DropdownMenu.Item>
              )}

              <DropdownMenu.Separator className="h-px bg-[var(--border-subtle)] my-1" />

              <DropdownMenu.Item
                onSelect={handleLogout}
                className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer outline-none"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Sign out
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  )
}

export default TopBar
