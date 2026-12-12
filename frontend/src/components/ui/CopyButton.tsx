import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'
import Button, { type ButtonProps } from './Button'

export interface CopyButtonProps extends Omit<ButtonProps, 'onClick'> {
  value: string
  label?: string
  toastMessage?: string
}

export function CopyButton({
  value,
  label,
  toastMessage = 'Copied to clipboard',
  variant = 'ghost',
  size = 'sm',
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast.success(toastMessage)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Unable to copy to clipboard')
    }
  }

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleCopy}
      aria-label={label ?? 'Copy to clipboard'}
      leftIcon={
        copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
        ) : (
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
        )
      }
      {...props}
    >
      {label ? (copied ? 'Copied' : label) : null}
    </Button>
  )
}

export default CopyButton
