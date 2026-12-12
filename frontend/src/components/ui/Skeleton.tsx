import { cn } from '../../lib/cn'

interface SkeletonProps {
  className?: string
  rows?: number
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'bg-[var(--bg-glass)] border border-[var(--border-subtle)] rounded-lg animate-pulse',
        className,
      )}
      aria-hidden="true"
    />
  )
}

export function SkeletonCard() {
  return (
    <div className="glass-card p-5 space-y-3" aria-hidden="true">
      <Skeleton className="h-3.5 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  )
}

export function SkeletonTable({ rows = 5 }: SkeletonProps) {
  return (
    <div className="space-y-2" aria-label="Loading table">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-xl" />
      ))}
    </div>
  )
}

const CHART_HEIGHTS = [42, 68, 54, 84, 62, 90, 48, 76, 66, 58, 72, 46]

export function SkeletonChart() {
  return (
    <div className="h-[240px] flex items-end gap-2 pt-4 px-2" aria-hidden="true">
      {CHART_HEIGHTS.map((h, i) => (
        <div
          key={i}
          className="flex-1 bg-[var(--bg-glass)] border border-[var(--border-subtle)] rounded-t-md animate-pulse"
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  )
}

export default Skeleton
