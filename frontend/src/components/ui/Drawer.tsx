import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface DrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  subtitle?: string
  children: ReactNode
  side?: 'right' | 'left'
  widthClass?: string
}

export function Drawer({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
  side = 'right',
  widthClass = 'max-w-md',
}: DrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in" />
        <Dialog.Content
          className={cn(
            'fixed top-0 bottom-0 z-50 w-full flex flex-col shadow-2xl',
            'bg-[var(--bg-surface-solid)] border-[var(--border-subtle)] text-fg',
            side === 'right' ? 'right-0 border-l' : 'left-0 border-r',
            widthClass,
          )}
        >
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[var(--border-subtle)] flex-shrink-0">
            <div className="min-w-0">
              <Dialog.Title className="text-sm font-semibold text-fg truncate">
                {title}
              </Dialog.Title>
              {subtitle && (
                <Dialog.Description className="text-xs text-fg-muted mt-0.5 truncate font-mono">
                  {subtitle}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close panel"
                className="p-1.5 rounded-lg text-fg-muted hover:text-fg hover:bg-[var(--bg-glass-hover)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default Drawer
