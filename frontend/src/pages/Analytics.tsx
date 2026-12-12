import { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import AdminLayout from '../components/layout/AdminLayout'
import TimeseriesChart from '../components/charts/TimeseriesChart'
import CostChart from '../components/charts/CostChart'
import LatencyChart from '../components/charts/LatencyChart'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card, { CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import ErrorState from '../components/common/ErrorState'
import EmptyState from '../components/common/EmptyState'
import { SkeletonTable } from '../components/common/Skeleton'
import {
  useBudgetEvents,
  useCosts,
  useErrors,
  useFallbacks,
  useLatency,
  useTimeseries,
} from '../hooks/useAnalytics'
import { dateRangeToBucket, dateRangeToParams, type DateRange } from '../types/analytics'
import { downloadCsv } from '../lib/csv'
import { cn } from '../lib/cn'

const RANGES: { label: string; value: DateRange }[] = [
  { label: '24h', value: '24h' },
  { label: '7d', value: '7d' },
  { label: '30d', value: '30d' },
  { label: 'Month', value: 'month' },
]

const COST_GROUPS = ['provider', 'model', 'team'] as const
type CostGroup = (typeof COST_GROUPS)[number]

export default function Analytics() {
  const [range, setRange] = useState<DateRange>('7d')
  const [costGroup, setCostGroup] = useState<CostGroup>('provider')

  const params = useMemo(() => dateRangeToParams(range), [range])
  const bucket = dateRangeToBucket(range)

  const tsQuery = useTimeseries({ ...params, bucket }, 60_000)
  const costsQuery = useCosts({ ...params, group_by: costGroup })
  const latencyQuery = useLatency(params)
  const errorsQuery = useErrors(params)
  const fallbacksQuery = useFallbacks(params)
  const budgetEventsQuery = useBudgetEvents(params)

  const tsData = tsQuery.data?.data ?? []
  const costsData = costsQuery.data?.data ?? []
  const latencyData = latencyQuery.data?.data ?? []
  const totalCost = costsData.reduce((s, d) => s + d.total_cost, 0)
  const totalTokensFromCosts = costsData.reduce((s, d) => s + d.total_tokens, 0)

  function exportTimeseriesCsv() {
    downloadCsv(
      `cortex-timeseries-${range}.csv`,
      ['timestamp', 'request_count', 'success_count', 'error_count', 'total_cost', 'avg_latency_ms'],
      tsData.map(d => [
        d.timestamp,
        d.request_count,
        d.success_count,
        d.error_count,
        d.total_cost,
        d.avg_latency_ms,
      ]),
    )
    toast.success('Exported timeseries CSV')
  }

  function exportCostsCsv() {
    downloadCsv(
      `cortex-costs-by-${costGroup}-${range}.csv`,
      [costGroup, 'total_cost_usd', 'request_count', 'total_tokens'],
      costsData.map(d => [d.group_key, d.total_cost, d.request_count, d.total_tokens]),
    )
    toast.success(`Exported costs (${costGroup}) CSV`)
  }

  function exportLatencyCsv() {
    downloadCsv(
      `cortex-latency-${range}.csv`,
      ['provider', 'request_count', 'avg_ms', 'p50_ms', 'p95_ms', 'p99_ms'],
      latencyData.map(d => [
        d.provider,
        d.request_count,
        d.avg_latency_ms,
        d.p50_latency_ms,
        d.p95_latency_ms,
        d.p99_latency_ms,
      ]),
    )
    toast.success('Exported latency CSV')
  }

  return (
    <AdminLayout
      title="Analytics"
      subtitle="Interactive usage, cost attribution, and latency percentiles"
      action={
        <div
          className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-glass)] border border-[var(--border-subtle)]"
          role="group"
          aria-label="Date range"
        >
          {RANGES.map(r => (
            <button
              key={r.value}
              id={`analytics-range-${r.value}`}
              type="button"
              onClick={() => setRange(r.value)}
              className={cn(
                'px-3 py-1 rounded-lg text-xs font-medium transition-colors',
                range === r.value
                  ? 'bg-brand-500/20 text-brand-400 border border-brand-500/40'
                  : 'text-fg-muted hover:text-fg',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      }
    >
      {/* Requests */}
      <section className="mb-6">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Requests Over Time</CardTitle>
              <CardDescription>Click legend labels to toggle Requests / Errors</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={tsData.length === 0}
              onClick={exportTimeseriesCsv}
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              Export CSV
            </Button>
          </CardHeader>
          {tsQuery.isError ? (
            <ErrorState message="Could not load request data" onRetry={() => tsQuery.refetch()} />
          ) : (
            <TimeseriesChart data={tsData} loading={tsQuery.isLoading} bucket={bucket} />
          )}
        </Card>
      </section>

      {/* Costs */}
      <section className="mb-6">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Cost Analytics</CardTitle>
              <CardDescription>
                Total: <span className="font-mono text-fg">${totalCost.toFixed(6)}</span> ·{' '}
                <span className="font-mono">{totalTokensFromCosts.toLocaleString()}</span> tokens
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="flex gap-1 p-1 rounded-lg bg-[var(--bg-glass)] border border-[var(--border-subtle)]"
                role="group"
                aria-label="Group costs by"
              >
                {COST_GROUPS.map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setCostGroup(g)}
                    className={cn(
                      'px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors',
                      costGroup === g
                        ? 'bg-brand-500/20 text-brand-400'
                        : 'text-fg-muted hover:text-fg',
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={costsData.length === 0}
                onClick={exportCostsCsv}
                leftIcon={<Download className="w-3.5 h-3.5" />}
              >
                CSV
              </Button>
            </div>
          </CardHeader>
          {costsQuery.isError ? (
            <ErrorState message="Could not load cost data" onRetry={() => costsQuery.refetch()} />
          ) : (
            <CostChart data={costsData} loading={costsQuery.isLoading} groupBy={costGroup} />
          )}
        </Card>
      </section>

      {/* Latency */}
      <section className="mb-6">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Latency Percentiles (Avg / p50 / p95 / p99)</CardTitle>
              <CardDescription>Click legend items to isolate specific percentiles</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={latencyData.length === 0}
              onClick={exportLatencyCsv}
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              Export CSV
            </Button>
          </CardHeader>
          {latencyQuery.isError ? (
            <ErrorState message="Could not load latency data" onRetry={() => latencyQuery.refetch()} />
          ) : (
            <LatencyChart data={latencyData} loading={latencyQuery.isLoading} />
          )}
        </Card>
      </section>

      {/* Errors + Fallbacks + Budget Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card>
          <CardHeader>
            <CardTitle>Errors</CardTitle>
          </CardHeader>
          {errorsQuery.isLoading ? (
            <SkeletonTable rows={3} />
          ) : errorsQuery.isError ? (
            <ErrorState message="Could not load errors" onRetry={() => errorsQuery.refetch()} />
          ) : (errorsQuery.data?.data ?? []).length === 0 ? (
            <EmptyState title="No errors recorded" description="All requests succeeded in this range" />
          ) : (
            <div className="space-y-2.5">
              {(errorsQuery.data?.data ?? []).slice(0, 8).map((e, i) => (
                <div
                  key={`${e.provider ?? 'p'}-${e.error_code ?? 'c'}-${i}`}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-fg-secondary capitalize">{e.provider ?? '?'}</span>
                    {e.error_code && (
                      <Badge variant="error" mono>
                        {e.error_code}
                      </Badge>
                    )}
                  </div>
                  <span className="font-mono font-semibold text-rose-400">{e.count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Failovers</CardTitle>
          </CardHeader>
          {fallbacksQuery.isLoading ? (
            <SkeletonTable rows={3} />
          ) : fallbacksQuery.isError ? (
            <ErrorState message="Could not load fallbacks" onRetry={() => fallbacksQuery.refetch()} />
          ) : (fallbacksQuery.data?.data ?? []).length === 0 ? (
            <EmptyState title="No failovers" description="Primary routes handled all traffic" />
          ) : (
            <div className="space-y-2.5">
              {(fallbacksQuery.data?.data ?? []).map((f, i) => (
                <div
                  key={`${f.from_provider ?? 'f'}-${f.to_provider ?? 't'}-${i}`}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="font-mono text-fg-secondary">
                    {f.from_provider ?? '?'} → {f.to_provider ?? '?'}
                  </span>
                  <Badge variant="warning" mono>
                    {f.count}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Budget Events</CardTitle>
          </CardHeader>
          {budgetEventsQuery.isLoading ? (
            <SkeletonTable rows={3} />
          ) : budgetEventsQuery.isError ? (
            <ErrorState message="Could not load budget events" onRetry={() => budgetEventsQuery.refetch()} />
          ) : (budgetEventsQuery.data?.data ?? []).length === 0 ? (
            <EmptyState title="No budget events" description="No threshold triggers in this range" />
          ) : (
            <div className="space-y-2.5">
              {(budgetEventsQuery.data?.data ?? []).map((e, i) => (
                <div
                  key={`${e.budget_action ?? 'a'}-${e.budget_policy_applied ?? 'p'}-${i}`}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-fg-secondary">{e.budget_action ?? '?'}</span>
                    {e.budget_policy_applied && (
                      <Badge variant="warning" mono>
                        {e.budget_policy_applied}
                      </Badge>
                    )}
                  </div>
                  <span className="font-mono font-semibold text-amber-400">{e.event_count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  )
}
