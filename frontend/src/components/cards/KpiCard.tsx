import { useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { MotionConfigContext, useReducedMotion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { SkeletonCard } from '../ui/Skeleton'

export interface KpiCardProps {
  label: string
  value: string | number
  /** Optional numeric value for count-up animation; formatted by `formatValue` */
  numericValue?: number
  formatValue?: (n: number) => string
  sparkline?: number[]
  sparklineColor?: string
  subtext?: string
  icon?: ReactNode
  trend?: 'up' | 'down' | 'neutral'
  loading?: boolean
}

function AnimatedDisplay({
  numericValue,
  formatValue,
  fallback,
}: {
  numericValue?: number
  formatValue?: (n: number) => string
  fallback: string | number
}) {
  const prefersReducedMotion = useReducedMotion()
  const motionConfig = useContext(MotionConfigContext)
  const instant = Boolean(prefersReducedMotion) || motionConfig.reducedMotion === 'always'
  const [current, setCurrent] = useState(numericValue ?? 0)
  const prevTargetRef = useRef(numericValue ?? 0)

  useEffect(() => {
    if (numericValue === undefined || instant) return
    const from = prevTargetRef.current
    const to = numericValue
    prevTargetRef.current = to

    if (from === to) return

    const durationMs = 550
    const start = performance.now()
    let rafId = 0

    function tick() {
      const progress = Math.min(1, (performance.now() - start) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCurrent(from + (to - from) * eased)
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [numericValue, instant])

  if (numericValue === undefined) return <>{fallback}</>
  const shown = instant ? numericValue : current
  return <>{formatValue ? formatValue(shown) : Math.round(shown).toLocaleString()}</>
}

function Sparkline({
  points,
  color = '#6366f1',
}: {
  points: number[]
  color?: string
}) {
  const gradId = useId()
  if (points.length < 2) return null

  const width = 96
  const height = 28
  const min = Math.min(...points)
  const max = Math.max(...points)
  const span = max - min || 1

  const coords = points.map((v, i) => {
    const x = (i / (points.length - 1)) * width
    const y = height - 4 - ((v - min) / span) * (height - 8)
    return { x, y }
  })

  const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-24 h-7 overflow-visible flex-shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.35} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path d={linePath} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function KpiCard({
  label,
  value,
  numericValue,
  formatValue,
  sparkline,
  sparklineColor = '#6366f1',
  subtext,
  icon,
  trend,
  loading = false,
}: KpiCardProps) {
  if (loading) {
    return <SkeletonCard />
  }

  const trendColor =
    trend === 'up'
      ? 'text-emerald-400'
      : trend === 'down'
        ? 'text-rose-400'
        : 'text-fg-muted'

  return (
    <div className="glass-card p-5 hover:bg-[var(--bg-glass-hover)] hover:border-[var(--border-strong)] transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-fg-muted uppercase tracking-wider truncate">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-bold text-fg tabular-nums font-mono truncate">
            <AnimatedDisplay
              numericValue={numericValue}
              formatValue={formatValue}
              fallback={value}
            />
          </p>
        </div>
        {icon && (
          <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-brand-500/12 border border-brand-500/20 flex items-center justify-center text-brand-400">
            {icon}
          </div>
        )}
      </div>

      {(subtext || (sparkline && sparkline.length >= 2)) && (
        <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex items-end justify-between gap-2">
          <p className={cn('text-xs truncate', trendColor)}>{subtext ?? ''}</p>
          {sparkline && sparkline.length >= 2 && (
            <Sparkline points={sparkline} color={sparklineColor} />
          )}
        </div>
      )}
    </div>
  )
}
