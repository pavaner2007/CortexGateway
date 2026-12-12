import { useState, type ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../../auth/AuthContext'
import { cn } from '../../lib/cn'
import Drawer from '../ui/Drawer'
import Tooltip from '../ui/Tooltip'
import BrandMark from './BrandMark'
import CommandPalette from './CommandPalette'
import PageTransition from './PageTransition'
import TopBar from './TopBar'
import { ADMIN_NAV_ITEMS } from './navItems'

const SIDEBAR_STORAGE_KEY = 'cxg_sidebar_collapsed'

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

interface Props {
  title: string
  subtitle?: string
  children: ReactNode
  action?: ReactNode
}

export default function AdminLayout({ title, subtitle, children, action }: Props) {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState<boolean>(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  function toggleCollapsed() {
    setCollapsed(prev => {
      const next = !prev
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }

  function handleLogout() {
    logout()
    toast.success('Signed out')
    navigate('/login', { replace: true })
  }

  function renderNavList(isCollapsed: boolean, onItemClick?: () => void) {
    return (
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {!isCollapsed && (
          <p className="px-3 pt-1 pb-2 text-[10px] font-semibold uppercase tracking-widest text-fg-muted">
            Admin
          </p>
        )}
        {ADMIN_NAV_ITEMS.map(item => {
          const Icon = item.icon
          const isActive =
            location.pathname === item.to ||
            (item.to === '/teams' && location.pathname.startsWith('/teams/'))

          const linkEl = (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onItemClick}
              aria-label={isCollapsed ? item.label : undefined}
              className={cn(
                'relative flex items-center gap-3 rounded-xl text-sm font-medium transition-colors duration-150',
                isCollapsed ? 'justify-center px-2 py-2.5' : 'px-3.5 py-2.5',
                isActive
                  ? 'text-fg'
                  : 'text-fg-secondary hover:text-fg hover:bg-[var(--bg-glass-hover)]',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={onItemClick ? undefined : 'sidebar-active-pill'}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-brand-500/15 border border-brand-500/35"
                  aria-hidden="true"
                />
              )}
              <Icon
                className={cn(
                  'w-4 h-4 relative z-10 flex-shrink-0',
                  isActive ? 'text-brand-400' : 'text-fg-muted',
                )}
                aria-hidden="true"
              />
              {!isCollapsed && <span className="relative z-10 truncate">{item.label}</span>}
            </NavLink>
          )

          if (isCollapsed) {
            return (
              <Tooltip key={item.to} content={item.label} side="right">
                {linkEl}
              </Tooltip>
            )
          }

          return linkEl
        })}
      </nav>
    )
  }

  return (
    <div className="relative flex h-screen overflow-hidden bg-canvas text-fg">
      {/* Subtle ambient grid & gradient glows */}
      <div className="pointer-events-none fixed inset-0 bg-grid-surface opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none fixed -top-48 left-1/4 w-[36rem] h-[36rem] rounded-full blur-3xl opacity-70"
        style={{ background: 'radial-gradient(circle, var(--glow-indigo), transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -bottom-48 right-1/5 w-[32rem] h-[32rem] rounded-full blur-3xl opacity-70"
        style={{ background: 'radial-gradient(circle, var(--glow-cyan), transparent 70%)' }}
        aria-hidden="true"
      />

      {/* ── Desktop Sidebar ─────────────────────────────────────────────────── */}
      <aside
        className={cn(
          'hidden lg:flex relative z-10 flex-shrink-0 flex-col border-r border-[var(--border-subtle)] glass-panel transition-[width] duration-200',
          collapsed ? 'w-[76px]' : 'w-64',
        )}
      >
        <div
          className={cn(
            'flex items-center border-b border-[var(--border-subtle)] h-16 px-4',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          <BrandMark collapsed={collapsed} />
          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-lg text-fg-muted hover:text-fg hover:bg-[var(--bg-glass-hover)] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-3">
            <Tooltip content="Expand sidebar" side="right">
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label="Expand sidebar"
                className="p-1.5 rounded-lg text-fg-muted hover:text-fg hover:bg-[var(--bg-glass-hover)] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        )}

        {renderNavList(collapsed)}

        {/* Sidebar footer */}
        <div className="p-3 border-t border-[var(--border-subtle)]">
          {!collapsed && (
            <div className="px-2 py-2 mb-2 rounded-xl bg-[var(--bg-glass)] border border-[var(--border-subtle)]">
              <p className="text-xs font-medium text-fg truncate capitalize">
                {session?.role ?? 'admin'}
              </p>
              <p className="text-[11px] font-mono text-fg-muted truncate">
                {session?.organization_id ? `${session.organization_id.slice(0, 12)}…` : '—'}
              </p>
            </div>
          )}

          {collapsed ? (
            <Tooltip content="Sign out" side="right">
              <button
                id="logout-button"
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="w-full flex items-center justify-center p-2.5 text-fg-muted hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </Tooltip>
          ) : (
            <button
              id="logout-button"
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-fg-secondary hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </aside>

      {/* ── Mobile Navigation Drawer ────────────────────────────────────────── */}
      <Drawer
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        title="Cortex Gateway"
        subtitle={session?.organization_id ? `Org ${session.organization_id.slice(0, 8)}…` : undefined}
        side="left"
        widthClass="max-w-xs"
      >
        <div className="flex flex-col h-full -m-5">
          {renderNavList(false, () => setMobileOpen(false))}
          <div className="p-4 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                handleLogout()
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </Drawer>

      {/* ── Main Content ────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
        <TopBar
          title={title}
          subtitle={subtitle}
          action={action}
          onOpenMobileNav={() => setMobileOpen(true)}
          onOpenCommandPalette={() => setPaletteOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {action && <div className="sm:hidden mb-4">{action}</div>}
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  )
}
