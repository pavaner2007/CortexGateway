import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn'

interface FieldShellProps {
  id?: string
  label?: string
  hint?: string
  error?: string
  className?: string
  children: ReactNode
}

function FieldShell({ id, label, hint, error, className, children }: FieldShellProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-fg-secondary">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-rose-400" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-fg-muted">{hint}</p>
      ) : null}
    </div>
  )
}

const baseFieldClass =
  'w-full rounded-xl bg-[var(--bg-input)] border border-[var(--border-subtle)] text-fg placeholder:text-fg-muted text-sm transition-colors focus:outline-none focus:border-brand-500/70 focus:ring-2 focus:ring-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  mono?: boolean
  leftIcon?: ReactNode
  rightElement?: ReactNode
  wrapperClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    hint,
    error,
    mono = false,
    leftIcon,
    rightElement,
    className,
    wrapperClassName,
    ...props
  },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId

  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={wrapperClassName}>
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3 text-fg-muted pointer-events-none flex items-center">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? 'true' : undefined}
          className={cn(
            baseFieldClass,
            'h-10 px-3',
            Boolean(leftIcon) && 'pl-9',
            Boolean(rightElement) && 'pr-10',
            mono && 'font-mono',
            error && 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20',
            className,
          )}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-2.5 flex items-center">{rightElement}</span>
        )}
      </div>
    </FieldShell>
  )
})

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  hint?: string
  error?: string
  mono?: boolean
  wrapperClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { id, label, hint, error, mono = false, className, wrapperClassName, children, ...props },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId

  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={wrapperClassName}>
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={error ? 'true' : undefined}
        className={cn(
          baseFieldClass,
          'h-10 px-3',
          mono && 'font-mono',
          error && 'border-rose-500/50',
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  )
})

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
  mono?: boolean
  wrapperClassName?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { id, label, hint, error, mono = false, className, wrapperClassName, ...props },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId

  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={wrapperClassName}>
      <textarea
        ref={ref}
        id={fieldId}
        aria-invalid={error ? 'true' : undefined}
        className={cn(
          baseFieldClass,
          'p-3 min-h-[96px]',
          mono && 'font-mono',
          error && 'border-rose-500/50',
          className,
        )}
        {...props}
      />
    </FieldShell>
  )
})

export default Input
