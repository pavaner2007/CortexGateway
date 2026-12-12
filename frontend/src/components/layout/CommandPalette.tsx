import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { Command } from 'cmdk'
import { useQueryClient } from '@tanstack/react-query'
import {
  Copy,
  LogOut,
  Moon,
  RefreshCw,
  Search,
  Sun,
} from 'lucide-react'
import { toast } from 'sonner'
import { ADMIN_NAV_ITEMS } from './navItems'
import { useTheme } from '../../theme/ThemeContext'
import { useAuth } from '../../auth/AuthContext'

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { theme, toggleTheme } = useTheme()
  const { session, logout } = useAuth()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onOpenChange])

  function runAndClose(action: () => void) {
    onOpenChange(false)
    action()
  }

  async function copyOrgId() {
    if (!session?.organization_id) return
    try {
      await navigator.clipboard.writeText(session.organization_id)
      toast.success('Organization ID copied')
    } catch {
      toast.error('Failed to copy Organization ID')
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in" />
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[16vh] px-4 pointer-events-none">
          <Dialog.Content
            aria-label="Command palette"
            className="pointer-events-auto w-full max-w-lg overflow-hidden rounded-2xl bg-[var(--bg-surface-solid)] border border-[var(--border-strong)] shadow-2xl animate-slide-up"
          >
            <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
            <Dialog.Description className="sr-only">
              Navigate between admin pages or trigger quick actions
            </Dialog.Description>

            <Command className="flex flex-col" label="Command menu">
              <div className="flex items-center gap-2.5 px-4 border-b border-[var(--border-subtle)]">
                <Search className="w-4 h-4 text-fg-muted flex-shrink-0" aria-hidden="true" />
                <Command.Input
                  placeholder="Jump to page or run an action…"
                  className="w-full h-12 bg-transparent text-sm text-fg placeholder:text-fg-muted focus:outline-none"
                />
                <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-fg-muted bg-[var(--bg-glass)] border border-[var(--border-subtle)] rounded">
                  ESC
                </kbd>
              </div>

              <Command.List className="max-h-80 overflow-y-auto p-2 space-y-2">
                <Command.Empty className="py-10 text-center text-xs text-fg-muted">
                  No matching pages or actions found.
                </Command.Empty>

                <Command.Group
                  heading="Navigation"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-fg-muted"
                >
                  {ADMIN_NAV_ITEMS.map(item => {
                    const Icon = item.icon
                    return (
                      <Command.Item
                        key={item.to}
                        value={`${item.label} ${item.description}`}
                        onSelect={() => runAndClose(() => navigate(item.to))}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm text-fg-secondary cursor-pointer transition-colors data-[selected=true]:bg-brand-500/15 data-[selected=true]:text-fg"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon className="w-4 h-4 text-brand-400 flex-shrink-0" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="font-medium truncate">{item.label}</p>
                            <p className="text-[11px] text-fg-muted truncate">{item.description}</p>
                          </div>
                        </div>
                        {item.shortcut && (
                          <span className="text-[10px] font-mono text-fg-muted flex-shrink-0">
                            {item.shortcut}
                          </span>
                        )}
                      </Command.Item>
                    )
                  })}
                </Command.Group>

                <Command.Separator className="h-px bg-[var(--border-subtle)] mx-2" />

                <Command.Group
                  heading="Actions"
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-fg-muted"
                >
                  <Command.Item
                    value="toggle theme dark light mode"
                    onSelect={() =>
                      runAndClose(() => {
                        toggleTheme()
                        toast.success(`Switched to ${theme === 'dark' ? 'light' : 'dark'} mode`)
                      })
                    }
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-fg-secondary cursor-pointer transition-colors data-[selected=true]:bg-brand-500/15 data-[selected=true]:text-fg"
                  >
                    {theme === 'dark' ? (
                      <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                    ) : (
                      <Moon className="w-4 h-4 text-brand-400" aria-hidden="true" />
                    )}
                    <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
                  </Command.Item>

                  <Command.Item
                    value="refresh reload data queries"
                    onSelect={() =>
                      runAndClose(() => {
                        void queryClient.invalidateQueries()
                        toast.success('Refreshing dashboard data')
                      })
                    }
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-fg-secondary cursor-pointer transition-colors data-[selected=true]:bg-brand-500/15 data-[selected=true]:text-fg"
                  >
                    <RefreshCw className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                    <span>Refresh All Data</span>
                  </Command.Item>

                  {session?.organization_id && (
                    <Command.Item
                      value="copy organization id org"
                      onSelect={() => runAndClose(() => void copyOrgId())}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-fg-secondary cursor-pointer transition-colors data-[selected=true]:bg-brand-500/15 data-[selected=true]:text-fg"
                    >
                      <Copy className="w-4 h-4 text-fg-muted" aria-hidden="true" />
                      <span>Copy Organization ID</span>
                    </Command.Item>
                  )}

                  <Command.Item
                    value="sign out logout"
                    onSelect={() =>
                      runAndClose(() => {
                        logout()
                        navigate('/login', { replace: true })
                      })
                    }
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-rose-400 cursor-pointer transition-colors data-[selected=true]:bg-rose-500/15"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Sign out</span>
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default CommandPalette
