import { cn } from '../../lib/cn'

export interface LiveIndicatorProps {
  status?: 'healthy' | 'degraded' | 'error' | 'loading'
  label?: string
  className?: string
}

export function LiveIndicator({
  status = 'healthy',
  label = 'Live',
  className,
}: LiveIndicatorProps) {
  const dotClass =
    status === 'healthy'
      ? 'status-dot--healthy'
      : status === 'degraded'
        ? 'status-dot--degraded'
        : status === 'error'
          ? 'status-dot--error'
          : 'status-dot--loading'

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium',
        'bg-[var(--bg-glass)] border border-[var(--border-subtle)] text-fg-secondary',
        className,
      )}
    >
      <span className={cn('status-dot', dotClass)} aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export default LiveIndicator
