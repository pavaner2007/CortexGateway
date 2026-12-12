import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { BadgeVariant } from './badgeVariants'

export type { BadgeVariant }

export interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  dot?: boolean
  pulse?: boolean
  mono?: boolean
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  success: 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-400 border-emerald-500/30',
  warning: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  error:   'bg-rose-500/15 text-rose-500 dark:text-rose-400 border-rose-500/30',
  info:    'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
  neutral: 'bg-slate-500/15 text-fg-secondary border-slate-500/25',
  purple:  'bg-violet-500/15 text-violet-500 dark:text-violet-400 border-violet-500/30',
  brand:   'bg-brand-500/15 text-brand-500 dark:text-brand-400 border-brand-500/30',
}

const dotClasses: Record<BadgeVariant, string> = {
  success: 'bg-emerald-400',
  warning: 'bg-amber-400',
  error:   'bg-rose-400',
  info:    'bg-cyan-400',
  neutral: 'bg-slate-400',
  purple:  'bg-violet-400',
  brand:   'bg-brand-400',
}

export function Badge({
  children,
  variant = 'neutral',
  dot = false,
  pulse = false,
  mono = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
        variantClasses[variant],
        mono && 'font-mono',
        className,
      )}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            dotClasses[variant],
            pulse && 'animate-pulse',
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}

export default Badge
