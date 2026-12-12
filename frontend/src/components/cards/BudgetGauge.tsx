import { cn } from '../../lib/cn'

export interface BudgetGaugeProps {
  percentage: number
  size?: number
  strokeWidth?: number
  className?: string
}

export function BudgetGauge({
  percentage,
  size = 96,
  strokeWidth = 8,
  className,
}: BudgetGaugeProps) {
  const clamped = Math.min(100, Math.max(0, percentage))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  const strokeColor =
    clamped >= 90 ? '#f43f5e' : clamped >= 70 ? '#f59e0b' : '#10b981'

  const textColor =
    clamped >= 90
      ? 'text-rose-400'
      : clamped >= 70
        ? 'text-amber-400'
        : 'text-emerald-400'

  return (
    <div
      className={cn('relative inline-flex items-center justify-center flex-shrink-0', className)}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Budget usage ${clamped.toFixed(1)}%`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('text-sm font-bold font-mono tabular-nums', textColor)}>
          {clamped.toFixed(0)}%
        </span>
      </div>
    </div>
  )
}

export default BudgetGauge
