import { AlertCircle, RefreshCw } from 'lucide-react'
import Button from './Button'
import { cn } from '../../lib/cn'

export interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load this section. Please try again.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center justify-center py-14 px-4 text-center', className)}
    >
      <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center mb-4">
        <AlertCircle className="w-5 h-5 text-rose-400" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold text-fg">{title}</p>
      <p className="text-fg-muted text-xs mt-1.5 max-w-xs leading-relaxed">{message}</p>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          className="mt-4"
        >
          Retry
        </Button>
      )}
    </div>
  )
}

export default ErrorState
