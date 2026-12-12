import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Cpu, HelpCircle, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import AdminLayout from '../components/layout/AdminLayout'
import Badge from '../components/ui/Badge'
import { circuitVariant } from '../components/ui/badgeVariants'
import Card, { CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { Tooltip } from '../components/ui/Tooltip'
import LatencyChart from '../components/charts/LatencyChart'
import ErrorState from '../components/common/ErrorState'
import EmptyState from '../components/common/EmptyState'
import { SkeletonCard } from '../components/common/Skeleton'
import { useProviders, useLatency, useErrors, useRequests } from '../hooks/useAnalytics'
import { getProviderModels } from '../api/analytics'
import { dateRangeToParams, type ProviderInfo } from '../types/analytics'

function ProviderIcon({ name }: { name: string }) {
  const lower = name.toLowerCase()
  if (lower === 'gemini') return <Sparkles className="w-4 h-4 text-brand-400" aria-hidden="true" />
  if (lower === 'groq') return <Zap className="w-4 h-4 text-cyan-400" aria-hidden="true" />
  return <Cpu className="w-4 h-4 text-emerald-400" aria-hidden="true" />
}

function ProviderCard({
  provider,
  reqCount,
  errCount,
  avgLatencyMs,
  p95LatencyMs,
  successRate,
  circuitState,
}: {
  provider: ProviderInfo
  reqCount: number
  errCount: number
  avgLatencyMs: number | null
  p95LatencyMs: number | null
  successRate: string | null
  circuitState: string | null
}) {
  const [hovered, setHovered] = useState(false)

  const modelsQuery = useQuery({
    queryKey: ['provider-models', provider.name],
    queryFn: () => getProviderModels(provider.name),
    enabled: hovered && provider.available,
    staleTime: 60_000,
    retry: false,
  })

  return (
    <Card
      hover
      onMouseEnter={() => setHovered(true)}
      onFocus={() => setHovered(true)}
      tabIndex={0}
      className="space-y-4 focus-visible:ring-2 focus-visible:ring-brand-500/60"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--bg-glass)] border border-[var(--border-subtle)] flex items-center justify-center flex-shrink-0">
            <ProviderIcon name={provider.name} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-fg capitalize truncate">{provider.name}</h2>
            <p className="text-xs text-fg-muted mt-0.5">LLM Provider Adapter</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-fg-muted">Availability</span>
            <Badge variant={provider.available ? 'success' : 'error'} dot pulse={provider.available}>
              {provider.available ? 'Enabled' : 'Disabled'}
            </Badge>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-fg-muted">Circuit</span>
            {circuitState ? (
              <Badge variant={circuitVariant(circuitState)} mono>
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                {circuitState}
              </Badge>
            ) : (
              <Tooltip
                content="No recent request logs recorded a circuit breaker state for this provider."
                side="left"
              >
                <button
                  type="button"
                  aria-label={`${provider.name} circuit breaker state unknown`}
                  className="inline-flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/80"
                >
                  <Badge variant="neutral" mono>
                    <HelpCircle className="w-3 h-3" aria-hidden="true" />
                    Unknown
                  </Badge>
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      </div>

      {/* Historical metrics */}
      <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2.5">
        <p className="text-[10px] text-fg-muted uppercase tracking-widest font-semibold">
          Last 24h Traffic Metrics
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-fg-muted">Requests</p>
            <p className="text-sm font-semibold font-mono text-fg tabular-nums">
              {reqCount.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-fg-muted">Errors</p>
            <p className="text-sm font-semibold font-mono text-rose-400 tabular-nums">
              {errCount.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-fg-muted">Avg Latency</p>
            <p className="text-sm font-semibold font-mono text-fg tabular-nums">
              {avgLatencyMs !== null ? `${avgLatencyMs.toFixed(0)}ms` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-fg-muted">Success Rate</p>
            <p className="text-sm font-semibold font-mono text-fg tabular-nums">
              {successRate !== null ? `${successRate}%` : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Hover / Focus Detail */}
      <div className="border-t border-[var(--border-subtle)] pt-3 text-xs text-fg-muted">
        <div className="flex items-center justify-between">
          <span>p95 Latency</span>
          <span className="font-mono text-fg-secondary">
            {p95LatencyMs !== null ? `${p95LatencyMs.toFixed(0)}ms` : '—'}
          </span>
        </div>
        {hovered && modelsQuery.data?.models && modelsQuery.data.models.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {modelsQuery.data.models.slice(0, 4).map(m => (
              <span
                key={m}
                className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-fg-secondary"
              >
                {m}
              </span>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}

export default function Providers() {
  const params = useMemo(() => dateRangeToParams('24h'), [])
  const providersQuery = useProviders(30_000)
  const latencyQuery = useLatency(params, 30_000)
  const errorsQuery = useErrors(params)
  const recentLogsQuery = useRequests({ page: 1, page_size: 50 })

  const providers = providersQuery.data?.providers ?? []
  const latencyMap = Object.fromEntries(
    (latencyQuery.data?.data ?? []).map(d => [d.provider, d]),
  )
  const errorMap: Record<string, number> = {}
  for (const e of errorsQuery.data?.data ?? []) {
    if (e.provider) {
      errorMap[e.provider] = (errorMap[e.provider] ?? 0) + e.count
    }
  }

  // Derive most recent observed circuit breaker state from logs; null if none observed
  const recentCbState: Record<string, string> = {}
  for (const log of recentLogsQuery.data?.data ?? []) {
    if (log.provider && log.circuit_breaker_state && !recentCbState[log.provider]) {
      recentCbState[log.provider] = log.circuit_breaker_state.toUpperCase()
    }
  }

  return (
    <AdminLayout
      title="Providers"
      subtitle="Configured LLM adapters, circuit states, and 24h traffic telemetry"
    >
      {providersQuery.isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[1, 2, 3].map(i => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : providersQuery.isError ? (
        <ErrorState message="Could not load providers" onRetry={() => providersQuery.refetch()} />
      ) : providers.length === 0 ? (
        <EmptyState title="No providers configured" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {providers.map(p => {
            const lat = latencyMap[p.name]
            const errCount = errorMap[p.name] ?? 0
            const reqCount = lat?.request_count ?? 0
            const successRate =
              reqCount > 0 ? (((reqCount - errCount) / reqCount) * 100).toFixed(1) : null
            const cbState = recentCbState[p.name] ?? null

            return (
              <ProviderCard
                key={p.name}
                provider={p}
                reqCount={reqCount}
                errCount={errCount}
                avgLatencyMs={lat?.avg_latency_ms ?? null}
                p95LatencyMs={lat?.p95_latency_ms ?? null}
                successRate={successRate}
                circuitState={cbState}
              />
            )
          })}
        </div>
      )}

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Latency Comparison (last 24h)</CardTitle>
            <CardDescription>
              Historical Avg / p50 / p95 / p99 latency percentiles — click legend items to filter
            </CardDescription>
          </div>
        </CardHeader>
        {latencyQuery.isError ? (
          <ErrorState message="Could not load latency data" onRetry={() => latencyQuery.refetch()} />
        ) : (
          <LatencyChart data={latencyQuery.data?.data ?? []} loading={latencyQuery.isLoading} />
        )}
      </Card>
    </AdminLayout>
  )
}
