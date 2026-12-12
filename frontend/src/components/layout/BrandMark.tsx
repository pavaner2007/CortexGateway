import { cn } from '../../lib/cn'

export function BrandMark({
  collapsed = false,
  className,
}: {
  collapsed?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-3 min-w-0', className)}>
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 via-violet-500 to-cyan-500 flex items-center justify-center shadow-glow-brand flex-shrink-0">
        <svg
          className="w-5 h-5 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v4m0 12v4M2 12h4m12 0h4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M19.07 4.93l-2.83 2.83m-8.48 8.48l-2.83 2.83" strokeLinecap="round" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <span className="text-sm font-bold text-fg block leading-tight tracking-tight">
            Cortex
          </span>
          <span className="text-[10px] text-brand-400 font-semibold tracking-widest uppercase block">
            Gateway
          </span>
        </div>
      )}
    </div>
  )
}

export default BrandMark
