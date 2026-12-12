import {
  Activity,
  ArrowRight,
  Clock,
  Cpu,
  DatabaseZap,
  DollarSign,
  FlaskConical,
  Gauge,
  GitBranch,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import type { ChatCompletionResponse } from '../../types/chat'
import Badge from '../ui/Badge'
import { circuitVariant } from '../ui/badgeVariants'
import Card, { CardHeader, CardTitle, CardDescription } from '../ui/Card'
import CopyButton from '../ui/CopyButton'

export function PlaygroundTelemetry({ result }: { result: ChatCompletionResponse }) {
  const { metadata: m, usage, provider, model } = result
  const selectedProvider = m.selected_provider ?? provider
  const selectedModel = m.selected_model ?? model

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Gateway Telemetry</CardTitle>
          <CardDescription>
            Routing, reliability, cost, and cache metadata returned by Cortex Gateway
          </CardDescription>
        </div>
        <CopyButton
          value={m.request_id}
          label="Request ID"
          toastMessage="Request ID copied"
        />
      </CardHeader>

      {/* Visual Status Badges */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <Badge variant="brand" dot mono>
          <Cpu className="w-3 h-3" aria-hidden="true" />
          {selectedProvider} / {selectedModel}
        </Badge>

        <Badge variant={m.cache_hit ? 'info' : 'neutral'} mono>
          <DatabaseZap className="w-3 h-3" aria-hidden="true" />
          {m.cache_hit ? 'Cache HIT' : 'Cache MISS'}
        </Badge>

        <Badge variant={m.failover_triggered ? 'warning' : 'success'} mono>
          <RefreshCw className="w-3 h-3" aria-hidden="true" />
          {m.failover_triggered
            ? `Failover: ${m.original_provider ?? '?'} → ${selectedProvider}`
            : `Retries: ${m.retry_count}`}
        </Badge>

        {m.circuit_breaker_state && (
          <Badge variant={circuitVariant(m.circuit_breaker_state)} mono>
            <ShieldCheck className="w-3 h-3" aria-hidden="true" />
            CB: {m.circuit_breaker_state}
          </Badge>
        )}

        {m.budget_downgraded && (
          <Badge variant="info" mono>
            <Wallet className="w-3 h-3" aria-hidden="true" />
            Budget Downgraded
          </Badge>
        )}

        {m.budget_warning && (
          <Badge variant="warning" mono>
            Budget Warning
          </Badge>
        )}

        {m.experiment_arm && (
          <Badge variant="purple" mono>
            <FlaskConical className="w-3 h-3" aria-hidden="true" />
            {m.experiment_id ?? 'exp'}: {m.experiment_arm}
          </Badge>
        )}
      </div>

      {/* Primary Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="rounded-xl p-3 bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 text-[11px] text-fg-muted">
            <Clock className="w-3.5 h-3.5 text-brand-400" aria-hidden="true" />
            <span>Latency</span>
          </div>
          <p className="text-base font-bold font-mono text-fg mt-1 tabular-nums">
            {m.latency_ms.toFixed(0)}ms
          </p>
        </div>

        <div className="rounded-xl p-3 bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 text-[11px] text-fg-muted">
            <Activity className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />
            <span>Tokens</span>
          </div>
          <p className="text-base font-bold font-mono text-fg mt-1 tabular-nums">
            {usage.total_tokens ?? '—'}
          </p>
          <p className="text-[10px] font-mono text-fg-muted">
            {usage.prompt_tokens ?? '—'} in / {usage.completion_tokens ?? '—'} out
          </p>
        </div>

        <div className="rounded-xl p-3 bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 text-[11px] text-fg-muted">
            <DollarSign className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>Actual Cost</span>
          </div>
          <p className="text-base font-bold font-mono text-fg mt-1 tabular-nums">
            {m.actual_cost !== null ? `$${m.actual_cost.toFixed(6)}` : '—'}
          </p>
          {m.estimated_cost !== null && (
            <p className="text-[10px] font-mono text-fg-muted">
              Est: ${m.estimated_cost.toFixed(6)}
            </p>
          )}
        </div>

        <div className="rounded-xl p-3 bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 text-[11px] text-fg-muted">
            <Gauge className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>Rate Limit Left</span>
          </div>
          <p className="text-base font-bold font-mono text-fg mt-1 tabular-nums">
            {m.rate_limit_remaining ?? '—'}
          </p>
          <p className="text-[10px] font-mono text-fg-muted">
            Mode: {m.routing_mode ?? 'auto'}
          </p>
        </div>
      </div>

      {/* Execution Path Strip */}
      <div className="rounded-xl p-3.5 bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)]">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-fg-muted mb-2.5">
          Execution Path
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-fg">
            Auth &amp; Policy
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-fg-muted" aria-hidden="true" />
          <span className="px-2.5 py-1 rounded-lg bg-brand-500/10 border border-brand-500/30 text-fg inline-flex items-center gap-1.5">
            <GitBranch className="w-3 h-3 text-brand-400" aria-hidden="true" />
            {m.routing_mode ?? 'auto'}
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-fg-muted" aria-hidden="true" />
          {m.cache_hit ? (
            <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-cyan-400">
              Semantic Cache HIT
            </span>
          ) : (
            <>
              {m.failover_triggered && (
                <>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-400">
                    Failover ({m.original_provider ?? '?'} → {selectedProvider})
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-fg-muted" aria-hidden="true" />
                </>
              )}
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-400">
                {selectedProvider} ({selectedModel})
              </span>
            </>
          )}
        </div>
      </div>
    </Card>
  )
}

export default PlaygroundTelemetry
