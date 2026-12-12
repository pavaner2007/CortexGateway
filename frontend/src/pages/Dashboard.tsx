import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  Building2,
  Clock,
  Cpu,
  DollarSign,
  MessageSquare,
  RefreshCw,
} from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import AdminLayout from '../components/layout/AdminLayout'
import KpiCard from '../components/cards/KpiCard'
import TimeseriesChart from '../components/charts/TimeseriesChart'
import CostChart from '../components/charts/CostChart'
import Card, { CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import LiveIndicator from '../components/ui/LiveIndicator'
import ErrorState from '../components/common/ErrorState'
import {
  useCosts,
  useLatency,
  useProviders,
  useTimeseries,
} from '../hooks/useAnalytics'
import { dateRangeToBucket, dateRangeToParams, type DateRange } from '../types/analytics'
import { useAuth } from '../auth/AuthContext'
import { cn } from '../lib/cn'

const RANGES: { label: string; value: DateRange }[] = [
  { label: '24h', value: '24h' },
  { label: '7d', value: '7d' },
  { label: '30d', value: '30d' },
  { label: 'Month', value: 'month' },
]

export default function Dashboard() {
  const [range, setRange] = useState<DateRange>('24h')
  const [tsMode, setTsMode] = useState<'traffic' | 'cost'>('traffic')
  const { session } = useAuth()
  const queryClient = useQueryClient()

  const params = useMemo(() => dateRangeToParams(range), [range])
  const bucket = dateRangeToBucket(range)

  const tsQuery = useTimeseries({ ...params, bucket }, 30_000)
  const costsQuery = useCosts({ ...params, group_by: 'provider' }, 30_000)
  const latencyQuery = useLatency(params, 30_000)
  const providersQuery = useProviders(30_000)

  const tsData = tsQuery.data?.data ?? []
  const totalRequests = tsData.reduce((s, d) => s + d.request_count, 0)
  const totalErrors = tsData.reduce((s, d) => s + d.error_count, 0)
  const totalCost = tsData.reduce((s, d) => s + d.total_cost, 0)
  const avgLatency = latencyQuery.data?.data[0]?.avg_latency_ms ?? null
  const errorRatePct = totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0

  const reqSparkline = tsData.map(d => d.request_count)
  const errSparkline = tsData.map(d => d.error_count)
  const costSparkline = tsData.map(d => d.total_cost)
  const latencySparkline = tsData
    .map(d => d.avg_latency_ms)
    .filter((v): v is number => v !== null)

  const providers = providersQuery.data?.providers ?? []
  const latencyMap = Object.fromEntries(
    (latencyQuery.data?.data ?? []).map(d => [d.provider ?? '', d]),
  )

  function handleRefresh() {
    void queryClient.invalidateQueries({ queryKey: ['analytics'] })
    void queryClient.invalidateQueries({ queryKey: ['providers'] })
    toast.success('Dashboard metrics refreshed')
  }

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Live gateway overview and provider telemetry"
      action={
        <div className="flex flex-wrap items-center gap-2">
          <LiveIndicator
            status={tsQuery.isError ? 'error' : 'healthy'}
            label="Live · 30s"
          />

          <div
            className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-glass)] border border-[var(--border-subtle)]"
            role="group"
            aria-label="Time range"
          >
            {RANGES.map(r => (
              <button
                key={r.value}
                id={`range-${r.value}`}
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

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            aria-label="Refresh metrics"
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>
      }
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <KpiCard
          label="Total Requests"
          value={totalRequests.toLocaleString()}
          numericValue={totalRequests}
          loading={tsQuery.isLoading}
          sparkline={reqSparkline}
          sparklineColor="#6366f1"
          subtext={`Range: ${range}`}
          icon={<MessageSquare className="w-4 h-4" />}
        />
        <KpiCard
          label="Total Errors"
          value={totalErrors.toLocaleString()}
          numericValue={totalErrors}
          loading={tsQuery.isLoading}
          sparkline={errSparkline}
          sparklineColor="#f43f5e"
          trend={totalErrors > 0 ? 'down' : 'neutral'}
          subtext={totalErrors === 0 ? 'Zero errors in range' : `${errorRatePct.toFixed(1)}% error rate`}
          icon={<AlertTriangle className="w-4 h-4" />}
        />
        <KpiCard
          label="Error Rate"
          value={`${errorRatePct.toFixed(1)}%`}
          numericValue={errorRatePct}
          formatValue={n => `${n.toFixed(1)}%`}
          loading={tsQuery.isLoading}
          trend={errorRatePct > 5 ? 'down' : 'up'}
          subtext={errorRatePct <= 1 ? 'Within nominal SLO' : 'Elevated error rate'}
          icon={<Activity className="w-4 h-4" />}
        />
        <KpiCard
          label="Avg Latency"
          value={avgLatency !== null ? `${avgLatency.toFixed(0)}ms` : '—'}
          numericValue={avgLatency ?? undefined}
          formatValue={n => `${n.toFixed(0)}ms`}
          loading={latencyQuery.isLoading}
          sparkline={latencySparkline}
          sparklineColor="#8b5cf6"
          subtext="Primary provider mean"
          icon={<Clock className="w-4 h-4" />}
        />
        <KpiCard
          label={`Cost (${range})`}
          value={`$${totalCost.toFixed(6)}`}
          numericValue={totalCost}
          formatValue={n => `$${n.toFixed(6)}`}
          loading={tsQuery.isLoading}
          sparkline={costSparkline}
          sparklineColor="#06b6d4"
          subtext="Reconciled token spend"
          icon={<DollarSign className="w-4 h-4" />}
        />
        <KpiCard
          label="Organization"
          value={session?.organization_id?.slice(0, 8) ?? '—'}
          subtext={`Role: ${session?.role ?? 'admin'}`}
          icon={<Building2 className="w-4 h-4" />}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>
                {tsMode === 'traffic' ? 'Requests Over Time' : 'Cost Over Time'}
              </CardTitle>
              <CardDescription>
                Click legend labels to toggle series visibility
              </CardDescription>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-glass)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setTsMode('traffic')}
                className={cn(
                  'px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
                  tsMode === 'traffic'
                    ? 'bg-brand-500/20 text-brand-400'
                    : 'text-fg-muted hover:text-fg',
                )}
              >
                Traffic
              </button>
              <button
                type="button"
                onClick={() => setTsMode('cost')}
                className={cn(
                  'px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
                  tsMode === 'cost'
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'text-fg-muted hover:text-fg',
                )}
              >
                Cost
              </button>
            </div>
          </CardHeader>
          {tsQuery.isError ? (
            <ErrorState message="Could not load request data" onRetry={() => tsQuery.refetch()} />
          ) : (
            <TimeseriesChart
              data={tsData}
              loading={tsQuery.isLoading}
              bucket={bucket}
              mode={tsMode}
            />
          )}
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Cost by Provider</CardTitle>
              <CardDescription>Spend distribution across registered adapters</CardDescription>
            </div>
          </CardHeader>
          {costsQuery.isError ? (
            <ErrorState message="Could not load cost data" onRetry={() => costsQuery.refetch()} />
          ) : (
            <CostChart
              data={costsQuery.data?.data ?? []}
              loading={costsQuery.isLoading}
              groupBy="provider"
            />
          )}
        </Card>
      </div>

      {/* Live Provider Health Tiles */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Live Provider Health</CardTitle>
            <CardDescription>
              Registered adapters and {range} average latency
            </CardDescription>
          </div>
          <Link to="/providers" className="text-xs font-medium text-brand-400 hover:text-brand-300">
            View details →
          </Link>
        </CardHeader>

        {providersQuery.isError ? (
          <ErrorState message="Could not load provider status" onRetry={() => providersQuery.refetch()} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {providers.map(p => {
              const lat = latencyMap[p.name]
              return (
                <div
                  key={p.name}
                  className="rounded-xl p-4 bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 flex-shrink-0">
                      <Cpu className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-fg capitalize truncate">{p.name}</p>
                      <p className="text-[11px] font-mono text-fg-muted truncate">
                        {lat?.avg_latency_ms
                          ? `${lat.avg_latency_ms.toFixed(0)}ms avg · ${lat.request_count} req`
                          : 'No recent traffic'}
                      </p>
                    </div>
                  </div>

                  <Badge variant={p.available ? 'success' : 'error'} dot pulse={p.available}>
                    {p.available ? 'Healthy' : 'Offline'}
                  </Badge>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </AdminLayout>
  )
}
