export type BadgeVariant =
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral'
  | 'purple'
  | 'brand'

export function statusVariant(status: string): BadgeVariant {
  if (status === 'success' || status === 'healthy') return 'success'
  if (status === 'rate_limited' || status === 'budget_blocked' || status === 'degraded') return 'warning'
  if (status === 'failure' || status === 'timeout' || status === 'error') return 'error'
  return 'neutral'
}

export function policyVariant(policy: string): BadgeVariant {
  if (policy === 'BLOCK') return 'error'
  if (policy === 'WARN') return 'warning'
  if (policy === 'DOWNGRADE') return 'info'
  return 'neutral'
}

export function circuitVariant(state: string): BadgeVariant {
  const s = state.toUpperCase()
  if (s === 'CLOSED') return 'success'
  if (s === 'HALF_OPEN') return 'warning'
  if (s === 'OPEN') return 'error'
  return 'neutral'
}
