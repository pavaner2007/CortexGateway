import { useState } from 'react'
import { KeyRound, Plus, ShieldAlert, Sliders, Trash2, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import Badge from '../ui/Badge'
import { policyVariant } from '../ui/badgeVariants'
import Button from '../ui/Button'
import Card, { CardHeader, CardTitle, CardDescription } from '../ui/Card'
import CopyButton from '../ui/CopyButton'
import Input, { Select } from '../ui/Input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table'
import ConfirmDialog from '../common/ConfirmDialog'
import ErrorState from '../common/ErrorState'
import EmptyState from '../common/EmptyState'
import { SkeletonCard, SkeletonTable } from '../common/Skeleton'
import BudgetBar from '../cards/BudgetBar'
import BudgetGauge from '../cards/BudgetGauge'
import { useApiKeys, useCreateApiKey, useRevokeApiKey } from '../../hooks/useTeams'
import { useBudget, useUpdateBudget } from '../../hooks/useBudget'
import { useRateLimits, useSetRateLimits } from '../../hooks/useRateLimits'
import { useDeleteTeamPolicy, useTeamPolicy, useUpdateTeamPolicy } from '../../hooks/usePolicy'
import type { BudgetPolicy } from '../../types/budget'
import type { BudgetAction, GuardrailMode, RoutingStrategy } from '../../types/policy'
import { ApiRequestError } from '../../api/client'

function fmt(iso: string | null | undefined) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' })
}

function safeMsg(err: unknown): string {
  if (err instanceof ApiRequestError) return err.message
  return 'An error occurred'
}

// ── API Keys Section ──────────────────────────────────────────────────────────

export function ApiKeysSection({ teamId, isOwnTeam }: { teamId: string; isOwnTeam: boolean }) {
  const { data, isLoading, isError, refetch } = useApiKeys(teamId)
  const createMut = useCreateApiKey(teamId)
  const revokeMut = useRevokeApiKey(teamId)

  const [newKeyName, setNewKeyName] = useState('')
  const [newKeyRole, setNewKeyRole] = useState<'admin' | 'member'>('member')
  const [showCreate, setShowCreate] = useState(false)
  const [createdKey, setCreatedKey] = useState<string | null>(null)
  const [revokeTarget, setRevokeTarget] = useState<string | null>(null)
  const [createError, setCreateError] = useState<string | null>(null)

  async function handleCreate() {
    if (!newKeyName.trim()) return
    setCreateError(null)
    try {
      const res = await createMut.mutateAsync({ name: newKeyName.trim(), role: newKeyRole })
      setCreatedKey(res.key) // shown ONCE
      setNewKeyName('')
      setShowCreate(false)
      toast.success('API key created — copy it before dismissing')
    } catch (e) {
      const msg = safeMsg(e)
      setCreateError(msg)
      toast.error(msg)
    }
  }

  async function handleRevoke() {
    if (!revokeTarget) return
    try {
      await revokeMut.mutateAsync(revokeTarget)
      toast.success('API key revoked')
    } catch (e) {
      toast.error(safeMsg(e))
    }
    setRevokeTarget(null)
  }

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <KeyRound className="w-4 h-4 text-brand-400 flex-shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-fg">API Keys</h2>
            {!isOwnTeam && (
              <p className="text-xs text-amber-400 mt-0.5">
                Key creation &amp; revocation only available for your own team
              </p>
            )}
          </div>
        </div>
        {isOwnTeam && (
          <Button
            id="create-key-button"
            variant={showCreate ? 'ghost' : 'secondary'}
            size="sm"
            onClick={() => setShowCreate(v => !v)}
            leftIcon={showCreate ? undefined : <Plus className="w-3.5 h-3.5" />}
          >
            {showCreate ? 'Cancel' : 'New Key'}
          </Button>
        )}
      </div>

      {/* Create key form */}
      {showCreate && (
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              id="new-key-name"
              label="Key Name"
              wrapperClassName="sm:col-span-2"
              value={newKeyName}
              onChange={e => setNewKeyName(e.target.value)}
              placeholder="e.g. Production App"
            />
            <Select
              id="new-key-role"
              label="Role"
              value={newKeyRole}
              onChange={e => setNewKeyRole(e.target.value as 'admin' | 'member')}
            >
              <option value="member">member</option>
              <option value="admin">admin</option>
            </Select>
          </div>
          {createError && (
            <p className="text-xs text-rose-400" role="alert">
              {createError}
            </p>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={handleCreate}
            loading={createMut.isPending}
            disabled={!newKeyName.trim()}
          >
            Create Key
          </Button>
        </div>
      )}

      {/* One-time key reveal */}
      {createdKey && (
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] bg-emerald-500/10 border-l-2 border-l-emerald-500 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-emerald-400">
              One-time reveal — copy this key now; it cannot be shown again
            </p>
            <CopyButton
              value={createdKey}
              label="Copy key"
              variant="secondary"
              toastMessage="API key copied to clipboard"
            />
          </div>
          <code className="block text-xs font-mono text-fg break-all bg-[var(--bg-canvas)]/80 border border-[var(--border-subtle)] p-2.5 rounded-xl">
            {createdKey}
          </code>
          <button
            type="button"
            onClick={() => setCreatedKey(null)}
            className="text-xs text-fg-muted hover:text-fg transition-colors"
          >
            I&apos;ve copied it — dismiss
          </button>
        </div>
      )}

      {/* Key list */}
      {isLoading ? (
        <div className="p-5">
          <SkeletonTable rows={3} />
        </div>
      ) : isError ? (
        <div className="p-5">
          <ErrorState message="Could not load API keys" onRetry={refetch} />
        </div>
      ) : (data?.keys ?? []).length === 0 ? (
        <div className="p-5">
          <EmptyState title="No API keys" description="Create the first key for this team" />
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {['Name', 'Prefix', 'Role', 'Status', 'Last Used', 'Expires', 'Action'].map(h => (
                <TableHead key={h}>{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {(data?.keys ?? []).map(k => (
              <TableRow key={k.id}>
                <TableCell className="font-medium text-fg">{k.name}</TableCell>
                <TableCell className="font-mono text-xs text-fg-secondary">{k.key_prefix}</TableCell>
                <TableCell>
                  <Badge variant={k.role === 'admin' ? 'purple' : 'neutral'}>{k.role}</Badge>
                </TableCell>
                <TableCell>
                  {k.revoked_at ? (
                    <Badge variant="error">Revoked</Badge>
                  ) : (
                    <Badge variant="success" dot>
                      Active
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-xs text-fg-muted">{fmt(k.last_used_at)}</TableCell>
                <TableCell className="text-xs text-fg-muted">
                  {fmt(k.expires_at) === '—' ? 'Never' : fmt(k.expires_at)}
                </TableCell>
                <TableCell>
                  {!k.revoked_at && isOwnTeam && (
                    <button
                      type="button"
                      onClick={() => setRevokeTarget(k.id)}
                      className="text-xs font-medium text-rose-400 hover:text-rose-300 transition-colors"
                    >
                      Revoke
                    </button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <ConfirmDialog
        open={!!revokeTarget}
        title="Revoke API Key"
        message="This key will immediately become invalid. This action cannot be undone."
        confirmLabel="Revoke Key"
        destructive
        onConfirm={handleRevoke}
        onCancel={() => setRevokeTarget(null)}
      />
    </Card>
  )
}

// ── Budget Section ────────────────────────────────────────────────────────────

export function BudgetSection({ teamId }: { teamId: string }) {
  const { data, isLoading, isError, error, refetch } = useBudget(teamId)
  const updateMut = useUpdateBudget(teamId)

  const [editing, setEditing] = useState(false)
  const [limitInput, setLimitInput] = useState('')
  const [policyInput, setPolicyInput] = useState<BudgetPolicy>('BLOCK')
  const [enabledInput, setEnabledInput] = useState(true)
  const [updateError, setUpdateError] = useState<string | null>(null)
  const [confirmSave, setConfirmSave] = useState(false)

  function startEdit() {
    if (!data) return
    setLimitInput(String(data.limit_amount))
    setPolicyInput(data.policy as BudgetPolicy)
    setEnabledInput(data.enabled)
    setEditing(true)
    setUpdateError(null)
  }

  async function handleSave() {
    setConfirmSave(false)
    const limit = parseFloat(limitInput)
    if (isNaN(limit) || limit <= 0) {
      setUpdateError('Limit must be a positive number')
      return
    }
    setUpdateError(null)
    try {
      await updateMut.mutateAsync({ limit_amount: limit, policy: policyInput, enabled: enabledInput })
      setEditing(false)
      toast.success('Team budget updated')
    } catch (e) {
      const msg = safeMsg(e)
      setUpdateError(msg)
      toast.error(msg)
    }
  }

  const is404 = error instanceof ApiRequestError && error.status === 404

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <Wallet className="w-4 h-4 text-brand-400" aria-hidden="true" />
          <div>
            <CardTitle>Budget</CardTitle>
            <CardDescription>Spending limit and threshold enforcement</CardDescription>
          </div>
        </div>
        {data && !editing && (
          <Button variant="ghost" size="sm" onClick={startEdit}>
            Edit
          </Button>
        )}
        {editing && (
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={updateMut.isPending}
              onClick={() => setConfirmSave(true)}
            >
              Save
            </Button>
          </div>
        )}
      </CardHeader>

      {isLoading ? (
        <SkeletonCard />
      ) : isError && !is404 ? (
        <ErrorState message="Could not load budget" onRetry={refetch} />
      ) : is404 || !data ? (
        <EmptyState title="No budget configured" description="Create a budget via the API or CLI" />
      ) : editing ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              id="budget-limit"
              label="Limit (USD)"
              type="number"
              min="0.01"
              step="0.01"
              mono
              value={limitInput}
              onChange={e => setLimitInput(e.target.value)}
            />
            <Select
              id="budget-policy"
              label="Policy"
              value={policyInput}
              onChange={e => setPolicyInput(e.target.value as BudgetPolicy)}
            >
              <option value="BLOCK">BLOCK</option>
              <option value="WARN">WARN</option>
              <option value="DOWNGRADE">DOWNGRADE</option>
            </Select>
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-fg-secondary">Enabled</span>
              <label className="flex items-center gap-2 cursor-pointer h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-subtle)]">
                <input
                  type="checkbox"
                  checked={enabledInput}
                  onChange={e => setEnabledInput(e.target.checked)}
                  className="w-4 h-4 rounded accent-brand-500"
                />
                <span className="text-sm text-fg">{enabledInput ? 'Enabled' : 'Paused'}</span>
              </label>
            </div>
          </div>
          {updateError && (
            <p className="text-xs text-rose-400" role="alert">
              {updateError}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <p className="text-xs text-fg-muted">Limit</p>
              <p className="text-base font-semibold font-mono text-fg">${data.limit_amount.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Used</p>
              <p className="text-base font-semibold font-mono text-fg">${data.current_usage.toFixed(4)}</p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Remaining</p>
              <p className="text-base font-semibold font-mono text-emerald-400">
                ${data.remaining_amount.toFixed(4)}
              </p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Policy</p>
              <Badge variant={policyVariant(data.policy)} mono>
                {data.policy}
              </Badge>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-2 border-t border-[var(--border-subtle)]">
            <BudgetGauge percentage={data.usage_percentage} size={84} />
            <div className="flex-1 w-full">
              <BudgetBar
                used={data.current_usage}
                limit={data.limit_amount}
                percentage={data.usage_percentage}
                policy={data.policy}
                label={`${data.period} budget`}
              />
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmSave}
        title="Save Budget Changes"
        message="Updating the budget limit or policy may immediately affect production traffic."
        confirmLabel="Save Changes"
        onConfirm={handleSave}
        onCancel={() => setConfirmSave(false)}
      />
    </Card>
  )
}

// ── Rate Limits Section ───────────────────────────────────────────────────────

export function RateLimitSection({ teamId }: { teamId: string }) {
  const { data, isLoading, isError, refetch } = useRateLimits(teamId)
  const setMut = useSetRateLimits(teamId)

  const [editing, setEditing] = useState(false)
  const [rpmInput, setRpmInput] = useState('')
  const [rphInput, setRphInput] = useState('')
  const [mutError, setMutError] = useState<string | null>(null)

  function startEdit() {
    if (!data) return
    setRpmInput(String(data.override_requests_per_minute ?? ''))
    setRphInput(String(data.override_requests_per_hour ?? ''))
    setEditing(true)
    setMutError(null)
  }

  async function handleSave() {
    const rpm = rpmInput ? parseInt(rpmInput, 10) : null
    const rph = rphInput ? parseInt(rphInput, 10) : null
    if (rpm !== null && (isNaN(rpm) || rpm <= 0)) {
      setMutError('RPM must be a positive integer')
      return
    }
    if (rph !== null && (isNaN(rph) || rph <= 0)) {
      setMutError('RPH must be a positive integer')
      return
    }
    setMutError(null)
    try {
      await setMut.mutateAsync({ requests_per_minute: rpm, requests_per_hour: rph })
      setEditing(false)
      toast.success('Rate limits saved')
    } catch (e) {
      const msg = safeMsg(e)
      setMutError(msg)
      toast.error(msg)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <Sliders className="w-4 h-4 text-brand-400" aria-hidden="true" />
          <div>
            <CardTitle>Rate Limits</CardTitle>
            <CardDescription>Per-team sliding-window overrides</CardDescription>
          </div>
        </div>
        {data && !editing && (
          <Button variant="ghost" size="sm" onClick={startEdit}>
            Edit
          </Button>
        )}
        {editing && (
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" loading={setMut.isPending} onClick={handleSave}>
              Save
            </Button>
          </div>
        )}
      </CardHeader>

      {isLoading ? (
        <SkeletonCard />
      ) : isError ? (
        <ErrorState message="Could not load rate limits" onRetry={refetch} />
      ) : !data ? null : editing ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              id="rl-rpm"
              label="Requests / minute (blank = global default)"
              type="number"
              min="1"
              mono
              value={rpmInput}
              onChange={e => setRpmInput(e.target.value)}
              placeholder={String(data.global_requests_per_minute)}
            />
            <Input
              id="rl-rph"
              label="Requests / hour (blank = disabled)"
              type="number"
              min="1"
              mono
              value={rphInput}
              onChange={e => setRphInput(e.target.value)}
              placeholder="none"
            />
          </div>
          {mutError && (
            <p className="text-xs text-rose-400" role="alert">
              {mutError}
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-fg-muted mb-1">Effective RPM</p>
            <p className="text-lg font-semibold font-mono text-fg">
              {data.effective_requests_per_minute}
            </p>
            {data.override_requests_per_minute !== null && (
              <Badge variant="purple" className="mt-1">
                Override
              </Badge>
            )}
          </div>
          <div>
            <p className="text-xs text-fg-muted mb-1">Effective RPH</p>
            <p className="text-lg font-semibold font-mono text-fg">
              {data.effective_requests_per_hour ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-fg-muted mb-1">Global RPM Default</p>
            <p className="text-sm font-mono text-fg-secondary">{data.global_requests_per_minute}</p>
          </div>
          <div>
            <p className="text-xs text-fg-muted mb-1">Override Active</p>
            <Badge variant={data.override_requests_per_minute !== null ? 'info' : 'neutral'}>
              {data.override_requests_per_minute !== null ? 'Yes' : 'Global default'}
            </Badge>
          </div>
        </div>
      )}
    </Card>
  )
}

// ── Declarative Policy Section (Phase 9C/9E) ──────────────────────────────────

export function PolicySection({ teamId }: { teamId: string }) {
  const { data, isLoading, isError, refetch } = useTeamPolicy(teamId)
  const updateMut = useUpdateTeamPolicy(teamId)
  const deleteMut = useDeleteTeamPolicy(teamId)

  const [editing, setEditing] = useState(false)
  const [strategy, setStrategy] = useState<RoutingStrategy>('auto')
  const [fallbackEnabled, setFallbackEnabled] = useState(true)
  const [budgetAction, setBudgetAction] = useState<BudgetAction>('BLOCK')
  const [cacheEnabled, setCacheEnabled] = useState(false)
  const [piiMode, setPiiMode] = useState<GuardrailMode>('off')
  const [injectionMode, setInjectionMode] = useState<GuardrailMode>('off')

  function startEdit() {
    if (!data) return
    setStrategy(data.policy.routing.strategy)
    setFallbackEnabled(data.policy.fallback.enabled)
    setBudgetAction(data.policy.budget.action)
    setCacheEnabled(data.policy.cache.enabled)
    setPiiMode(data.policy.guardrails?.pii_detection ?? 'off')
    setInjectionMode(data.policy.guardrails?.injection_detection ?? 'off')
    setEditing(true)
  }

  async function handleSave() {
    try {
      await updateMut.mutateAsync({
        routing: { strategy },
        fallback: { enabled: fallbackEnabled },
        budget: { action: budgetAction },
        cache: { enabled: cacheEnabled },
        guardrails: {
          pii_detection: piiMode,
          injection_detection: injectionMode,
        },
      })
      setEditing(false)
      toast.success('Team policy updated')
    } catch (e) {
      toast.error(safeMsg(e))
    }
  }

  async function handleReset() {
    try {
      await deleteMut.mutateAsync()
      setEditing(false)
      toast.success('Reverted to global default policy')
    } catch (e) {
      toast.error(safeMsg(e))
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-4 h-4 text-brand-400" aria-hidden="true" />
          <div>
            <CardTitle>Policy Engine</CardTitle>
            <CardDescription>Routing, failover, semantic cache, and guardrails</CardDescription>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {data && (
            <Badge variant={data.source === 'team' ? 'purple' : 'neutral'} mono>
              {data.source === 'team' ? 'team override' : 'global default'}
            </Badge>
          )}
          {data && !editing && (
            <Button variant="ghost" size="sm" onClick={startEdit}>
              Edit
            </Button>
          )}
          {editing && (
            <>
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" loading={updateMut.isPending} onClick={handleSave}>
                Save
              </Button>
            </>
          )}
        </div>
      </CardHeader>

      {isLoading ? (
        <SkeletonCard />
      ) : isError ? (
        <ErrorState message="Could not load team policy" onRetry={refetch} />
      ) : !data ? null : editing ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Routing Strategy"
              mono
              value={strategy}
              onChange={e => setStrategy(e.target.value as RoutingStrategy)}
            >
              <option value="auto">auto</option>
              <option value="lowest_latency">lowest_latency</option>
              <option value="lowest_cost">lowest_cost</option>
              <option value="best_available">best_available</option>
              <option value="capability_based">capability_based</option>
              <option value="manual">manual</option>
            </Select>
            <Select
              label="Budget Action"
              mono
              value={budgetAction}
              onChange={e => setBudgetAction(e.target.value as BudgetAction)}
            >
              <option value="BLOCK">BLOCK</option>
              <option value="WARN">WARN</option>
              <option value="DOWNGRADE">DOWNGRADE</option>
            </Select>
            <Select
              label="PII Detection"
              mono
              value={piiMode}
              onChange={e => setPiiMode(e.target.value as GuardrailMode)}
            >
              <option value="off">off</option>
              <option value="warn">warn</option>
              <option value="block">block</option>
            </Select>
            <Select
              label="Injection Detection"
              mono
              value={injectionMode}
              onChange={e => setInjectionMode(e.target.value as GuardrailMode)}
            >
              <option value="off">off</option>
              <option value="warn">warn</option>
              <option value="block">block</option>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs text-fg cursor-pointer">
              <input
                type="checkbox"
                checked={fallbackEnabled}
                onChange={e => setFallbackEnabled(e.target.checked)}
                className="w-4 h-4 rounded accent-brand-500"
              />
              <span>Automatic Failover Enabled</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-fg cursor-pointer">
              <input
                type="checkbox"
                checked={cacheEnabled}
                onChange={e => setCacheEnabled(e.target.checked)}
                className="w-4 h-4 rounded accent-brand-500"
              />
              <span>Semantic Cache Enabled</span>
            </label>
          </div>

          {data.source === 'team' && (
            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <Button
                variant="danger"
                size="sm"
                loading={deleteMut.isPending}
                onClick={handleReset}
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
              >
                Reset to Global Default
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
            <p className="text-fg-muted">Routing</p>
            <p className="font-mono font-semibold text-fg mt-1">{data.policy.routing.strategy}</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
            <p className="text-fg-muted">Failover</p>
            <p className="font-mono font-semibold text-fg mt-1">
              {data.policy.fallback.enabled ? 'enabled' : 'disabled'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
            <p className="text-fg-muted">Budget Action</p>
            <p className="font-mono font-semibold text-fg mt-1">{data.policy.budget.action}</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
            <p className="text-fg-muted">Semantic Cache</p>
            <p className="font-mono font-semibold text-fg mt-1">
              {data.policy.cache.enabled ? 'enabled' : 'disabled'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
            <p className="text-fg-muted">PII Guardrail</p>
            <p className="font-mono font-semibold text-fg mt-1">
              {data.policy.guardrails?.pii_detection ?? 'off'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
            <p className="text-fg-muted">Injection Guardrail</p>
            <p className="font-mono font-semibold text-fg mt-1">
              {data.policy.guardrails?.injection_detection ?? 'off'}
            </p>
          </div>
        </div>
      )}
    </Card>
  )
}
