import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { circuitVariant, policyVariant, statusVariant } from '../components/ui/badgeVariants'
import Input from '../components/ui/Input'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import { ConfirmModal } from '../components/ui/Modal'

describe('UI Primitives', () => {
  it('Button disables during loading and fires click when enabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Save</Button>)

    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    )
    expect(screen.getByRole('button', { name: 'Saving' })).toBeDisabled()
  })

  it('Badge maps semantic status, policy, and circuit breaker variants', () => {
    expect(statusVariant('success')).toBe('success')
    expect(statusVariant('rate_limited')).toBe('warning')
    expect(statusVariant('failure')).toBe('error')

    expect(policyVariant('BLOCK')).toBe('error')
    expect(policyVariant('WARN')).toBe('warning')
    expect(policyVariant('DOWNGRADE')).toBe('info')

    expect(circuitVariant('CLOSED')).toBe('success')
    expect(circuitVariant('HALF_OPEN')).toBe('warning')
    expect(circuitVariant('OPEN')).toBe('error')

    render(
      <Badge variant="success" dot pulse>
        healthy
      </Badge>,
    )
    expect(screen.getByText('healthy')).toBeInTheDocument()
  })

  it('Input associates label and renders error alert', () => {
    render(<Input label="API Key" error="Required field" />)
    const input = screen.getByLabelText('API Key')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Required field')
  })

  it('EmptyState and ErrorState render content and trigger retry', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    render(
      <>
        <EmptyState title="No items" description="Create your first team" />
        <ErrorState message="Request timed out" onRetry={onRetry} />
      </>,
    )

    expect(screen.getByText('No items')).toBeInTheDocument()
    expect(screen.getByText('Create your first team')).toBeInTheDocument()
    expect(screen.getByText('Request timed out')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('ConfirmModal handles confirm and cancel actions', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onCancel = vi.fn()

    render(
      <ConfirmModal
        open
        title="Revoke Key"
        message="This cannot be undone."
        confirmLabel="Revoke"
        destructive
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Revoke' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})
