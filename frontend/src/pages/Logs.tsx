import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, ArrowUpDown, ScrollText } from 'lucide-react'
import AdminLayout from '../components/layout/AdminLayout'
import DataTable from '../components/tables/DataTable'
import Pagination from '../components/tables/Pagination'
import Badge from '../components/ui/Badge'
import { statusVariant } from '../components/ui/badgeVariants'
import Card from '../components/ui/Card'
import CopyButton from '../components/ui/CopyButton'
import Drawer from '../components/ui/Drawer'
import { Select } from '../components/ui/Input'
import ErrorState from '../components/common/ErrorState'
import Spinner from '../components/common/Spinner'
import RequestFlow from '../components/telemetry/RequestFlow'
import { useRequests } from '../hooks/useAnalytics'
import type { RequestLogItem } from '../types/analytics'

function fmt(iso: string) {
  return new Date(iso).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

type SortField = 'created_at' | 'status' | 'provider' | 'latency_ms' | 'total_tokens' | 'actual_cost'
type SortDir = 'asc' | 'desc'

// ── Detail Drawer ─────────────────────────────────────────────────────────────

function LogDetailDrawer({
  log,
  onClose,
}: {
  log: RequestLogItem | null
  onClose: () => void
}) {
  return (
    <Drawer
      open={!!log}
      onOpenChange={open => {
        if (!open) onClose()
      }}
      title="Request Detail"
      subtitle={log?.request_id}
      widthClass="max-w-xl"
    >
      {log && (
        <div className="space-y-5">
          <RequestFlow log={log} />

          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={statusVariant(log.status)} dot>
                {log.status}
              </Badge>
              {log.failover_triggered && <Badge variant="warning">Failover</Badge>}
              {log.cache_hit && <Badge variant="info">Cache Hit</Badge>}
              {log.experiment_arm && (
                <Badge variant="purple" mono>
                  Arm: {log.experiment_arm}
                </Badge>
              )}
              {log.guardrail_action && (
                <Badge variant={log.guardrail_action === 'block' ? 'error' : 'warning'} mono>
                  Guardrail: {log.guardrail_action}
                </Badge>
              )}
            </div>
            <CopyButton value={log.request_id} label="Copy ID" toastMessage="Request ID copied" />
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)] text-xs">
            {[
              ['Request ID', log.request_id],
              ['Created At', fmt(log.created_at)],
              ['Status', log.status],
              ['Provider', log.provider ?? '—'],
              ['Model', log.model ?? '—'],
              ['Routing Mode', log.routing_mode ?? '—'],
              ['HTTP Status', log.http_status_code ?? '—'],
              ['Latency', log.latency_ms !== null ? `${log.latency_ms.toFixed(1)}ms` : '—'],
              ['Prompt Tokens', log.prompt_tokens ?? '—'],
              ['Completion Tokens', log.completion_tokens ?? '—'],
              ['Total Tokens', log.total_tokens ?? '—'],
              ['Est. Cost', log.estimated_cost !== null ? `$${log.estimated_cost.toFixed(8)}` : '—'],
              ['Actual Cost', log.actual_cost !== null ? `$${log.actual_cost.toFixed(8)}` : '—'],
              ['Retries', log.retry_count],
              [
                'Failover',
                log.failover_triggered
                  ? `${log.failover_from_provider ?? '?'} → ${log.failover_to_provider ?? '?'}`
                  : 'No',
              ],
              ['CB State', log.circuit_breaker_state ?? '—'],
              ['Budget Policy', log.budget_policy_applied ?? '—'],
              ['Budget Action', log.budget_action ?? '—'],
              [
                'Cache Hit',
                log.cache_hit === undefined || log.cache_hit === null
                  ? '—'
                  : log.cache_hit
                    ? 'Yes'
                    : 'No',
              ],
              [
                'Guardrail Result',
                log.guardrail_action
                  ? `${log.guardrail_action}${log.guardrails_triggered ? ` (${log.guardrails_triggered})` : ''}`
                  : '—',
              ],
              [
                'Experiment Arm',
                log.experiment_id
                  ? `${log.experiment_id} · ${log.experiment_arm ?? '—'}`
                  : '—',
              ],
              ['Error Code', log.error_code ?? '—'],
              ['Trace ID', log.trace_id ?? '—'],
              ['Team', log.team_id ?? '—'],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex items-start gap-3 px-4 py-2.5">
                <span className="text-fg-muted w-36 flex-shrink-0">{label}</span>
                <span className="text-fg break-all font-mono">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Drawer>
  )
}

// ── Sortable Header ───────────────────────────────────────────────────────────

function SortHeader({
  label,
  field,
  activeField,
  dir,
  onSort,
}: {
  label: string
  field: SortField
  activeField: SortField
  dir: SortDir
  onSort: (f: SortField) => void
}) {
  const active = activeField === field
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-fg-muted hover:text-fg transition-colors"
    >
      <span>{label}</span>
      {active ? (
        dir === 'asc' ? (
          <ArrowUp className="w-3 h-3 text-brand-400" aria-hidden="true" />
        ) : (
          <ArrowDown className="w-3 h-3 text-brand-400" aria-hidden="true" />
        )
      ) : (
        <ArrowUpDown className="w-3 h-3 opacity-50" aria-hidden="true" />
      )}
    </button>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function Logs() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedLog, setSelectedLog] = useState<RequestLogItem | null>(null)
  const [sortField, setSortField] = useState<SortField>('created_at')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const page = parseInt(searchParams.get('page') ?? '1', 10)
  const statusFilter = searchParams.get('status') ?? ''
  const providerFilter = searchParams.get('provider') ?? ''

  const { data, isLoading, isError, refetch } = useRequests({
    page,
    page_size: 50,
    status: statusFilter || undefined,
    provider: providerFilter || undefined,
  })

  const rawLogs = useMemo(() => data?.data ?? [], [data?.data])
  const pagination = data?.pagination ?? { page: 1, page_size: 50, total: 0 }

  const sortedLogs = useMemo(() => {
    const copy = [...rawLogs]
    copy.sort((a, b) => {
      let cmp: number
      if (sortField === 'created_at') {
        cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      } else if (sortField === 'status' || sortField === 'provider') {
        cmp = String(a[sortField] ?? '').localeCompare(String(b[sortField] ?? ''))
      } else {
        cmp = (a[sortField] ?? -1) - (b[sortField] ?? -1)
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [rawLogs, sortField, sortDir])

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  function setPage(p: number) {
    setSearchParams(prev => {
      prev.set('page', String(p))
      return prev
    })
  }

  const columns = [
    {
      key: 'created_at',
      label: (
        <SortHeader
          label="Time"
          field="created_at"
          activeField={sortField}
          dir={sortDir}
          onSort={handleSort}
        />
      ),
      render: (r: RequestLogItem) => (
        <span className="text-fg-secondary text-xs font-mono">{fmt(r.created_at)}</span>
      ),
    },
    {
      key: 'status',
      label: (
        <SortHeader
          label="Status"
          field="status"
          activeField={sortField}
          dir={sortDir}
          onSort={handleSort}
        />
      ),
      render: (r: RequestLogItem) => (
        <Badge variant={statusVariant(r.status)} dot>
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'provider',
      label: (
        <SortHeader
          label="Provider"
          field="provider"
          activeField={sortField}
          dir={sortDir}
          onSort={handleSort}
        />
      ),
      render: (r: RequestLogItem) => (
        <span className="capitalize text-fg font-medium">{r.provider ?? '—'}</span>
      ),
    },
    {
      key: 'model',
      label: 'Model',
      render: (r: RequestLogItem) => (
        <span className="text-fg-secondary text-xs font-mono">{r.model ?? '—'}</span>
      ),
    },
    {
      key: 'latency_ms',
      label: (
        <SortHeader
          label="Latency"
          field="latency_ms"
          activeField={sortField}
          dir={sortDir}
          onSort={handleSort}
        />
      ),
      render: (r: RequestLogItem) => (
        <span className="text-fg tabular-nums font-mono text-xs">
          {r.latency_ms !== null ? `${r.latency_ms.toFixed(0)}ms` : '—'}
        </span>
      ),
    },
    {
      key: 'total_tokens',
      label: (
        <SortHeader
          label="Tokens"
          field="total_tokens"
          activeField={sortField}
          dir={sortDir}
          onSort={handleSort}
        />
      ),
      render: (r: RequestLogItem) => (
        <span className="text-fg-secondary text-xs font-mono tabular-nums">
          {r.total_tokens ?? '—'}
        </span>
      ),
    },
    {
      key: 'actual_cost',
      label: (
        <SortHeader
          label="Cost"
          field="actual_cost"
          activeField={sortField}
          dir={sortDir}
          onSort={handleSort}
        />
      ),
      render: (r: RequestLogItem) => (
        <span className="text-fg text-xs font-mono tabular-nums">
          {r.actual_cost !== null ? `$${r.actual_cost.toFixed(6)}` : '—'}
        </span>
      ),
    },
  ]

  return (
    <AdminLayout
      title="Request Logs"
      subtitle="Sortable, filterable request audit trail — click any row to inspect execution path"
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={e =>
              setSearchParams(prev => {
                prev.set('status', e.target.value)
                prev.set('page', '1')
                return prev
              })
            }
            className="h-9 text-xs"
          >
            <option value="">All statuses</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
            <option value="rate_limited">Rate Limited</option>
            <option value="budget_blocked">Budget Blocked</option>
            <option value="timeout">Timeout</option>
          </Select>

          <Select
            aria-label="Filter by provider"
            value={providerFilter}
            onChange={e =>
              setSearchParams(prev => {
                prev.set('provider', e.target.value)
                prev.set('page', '1')
                return prev
              })
            }
            className="h-9 text-xs"
          >
            <option value="">All providers</option>
            <option value="groq">Groq</option>
            <option value="gemini">Gemini</option>
            <option value="ollama">Ollama</option>
          </Select>

          {isLoading && <Spinner size="sm" />}
        </div>
      }
    >
      <Card padding="none" className="overflow-hidden">
        {isError ? (
          <div className="p-5">
            <ErrorState message="Could not load logs" onRetry={refetch} />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={sortedLogs}
              keyFn={r => r.request_id}
              onRowClick={r => setSelectedLog(r)}
              emptyMessage={isLoading ? 'Loading request logs…' : 'No requests found'}
            />
            {pagination.total > 0 && (
              <div className="px-4 py-2 border-t border-[var(--border-subtle)] flex items-center gap-2 text-[11px] text-fg-muted">
                <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Click any row to view Request Execution Path &amp; metadata</span>
              </div>
            )}
            <Pagination
              page={pagination.page}
              pageSize={pagination.page_size}
              total={pagination.total}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <LogDetailDrawer log={selectedLog} onClose={() => setSelectedLog(null)} />
    </AdminLayout>
  )
}
