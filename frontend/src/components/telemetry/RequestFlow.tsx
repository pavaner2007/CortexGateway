import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  DatabaseZap,
  Gauge,
  GitBranch,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  Wallet,
} from 'lucide-react'
import type { RequestLogItem } from '../../types/analytics'
import { cn } from '../../lib/cn'

interface FlowStep {
  label: string
  detail: string
  status: 'ok' | 'warn' | 'error' | 'skip'
  icon: typeof KeyRound
}

export function RequestFlow({ log }: { log: RequestLogItem }) {
  const rateLimited = log.status === 'rate_limited'
  const budgetBlocked = log.status === 'budget_blocked'
  const failed = log.status === 'failure' || log.status === 'timeout'
  const cacheHit = Boolean(log.cache_hit)

  const steps: FlowStep[] = [
    {
      label: 'Auth',
      detail: log.team_id ? `Team ${log.team_id.slice(0, 8)}` : 'Authenticated',
      status: 'ok',
      icon: KeyRound,
    },
    {
      label: 'Rate Limit',
      detail: rateLimited ? '429 Exceeded' : 'Within window',
      status: rateLimited ? 'error' : 'ok',
      icon: Gauge,
    },
    {
      label: 'Budget',
      detail: budgetBlocked
        ? `Blocked (${log.budget_policy_applied ?? 'BLOCK'})`
        : log.budget_action
          ? `${log.budget_policy_applied ?? 'Policy'} · ${log.budget_action}`
          : 'Cleared',
      status: budgetBlocked ? 'error' : log.budget_action ? 'warn' : 'ok',
      icon: Wallet,
    },
  ]

  if (log.guardrail_action || log.guardrails_triggered) {
    steps.push({
      label: 'Guardrails',
      detail: log.guardrail_action ?? 'Triggered',
      status: log.guardrail_action === 'block' ? 'error' : 'warn',
      icon: ShieldAlert,
    })
  }

  if (cacheHit) {
    steps.push({
      label: 'Semantic Cache',
      detail: 'HIT (<5ms)',
      status: 'ok',
      icon: DatabaseZap,
    })
  } else if (!rateLimited && !budgetBlocked) {
    steps.push({
      label: 'Routing',
      detail: log.routing_mode ?? 'auto',
      status: 'ok',
      icon: GitBranch,
    })

    if (log.failover_triggered || log.retry_count > 0) {
      steps.push({
        label: 'Reliability',
        detail: log.failover_triggered
          ? `${log.failover_from_provider ?? '?'} → ${log.failover_to_provider ?? log.provider ?? '?'}`
          : `${log.retry_count} retry${log.retry_count === 1 ? '' : 's'}`,
        status: 'warn',
        icon: RefreshCw,
      })
    }

    steps.push({
      label: 'Provider',
      detail: log.provider ? `${log.provider}${log.model ? ` · ${log.model}` : ''}` : 'None',
      status: failed ? 'error' : 'ok',
      icon: Cpu,
    })
  }

  steps.push({
    label: 'Response',
    detail: log.http_status_code ? `HTTP ${log.http_status_code}` : log.status,
    status: failed || rateLimited || budgetBlocked ? 'error' : 'ok',
    icon: failed || rateLimited || budgetBlocked ? AlertTriangle : CheckCircle2,
  })

  return (
    <div className="rounded-xl bg-[var(--bg-canvas)]/70 border border-[var(--border-subtle)] p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted mb-3">
        Request Execution Path
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {steps.map((step, idx) => {
          const Icon = step.icon
          return (
            <div key={`${step.label}-${idx}`} className="flex items-center gap-2">
              <div
                className={cn(
                  'rounded-xl px-2.5 py-2 border text-xs min-w-[84px]',
                  step.status === 'ok' && 'bg-emerald-500/10 border-emerald-500/30',
                  step.status === 'warn' && 'bg-amber-500/10 border-amber-500/30',
                  step.status === 'error' && 'bg-rose-500/10 border-rose-500/30',
                  step.status === 'skip' && 'bg-[var(--bg-glass)] border-[var(--border-subtle)]',
                )}
              >
                <div className="flex items-center gap-1.5 font-semibold text-fg">
                  <Icon
                    className={cn(
                      'w-3.5 h-3.5 flex-shrink-0',
                      step.status === 'ok' && 'text-emerald-400',
                      step.status === 'warn' && 'text-amber-400',
                      step.status === 'error' && 'text-rose-400',
                    )}
                    aria-hidden="true"
                  />
                  <span>{step.label}</span>
                </div>
                <p className="text-[10px] font-mono text-fg-muted mt-0.5 truncate max-w-[140px]">
                  {step.detail}
                </p>
              </div>
              {idx < steps.length - 1 && (
                <ArrowRight className="w-3.5 h-3.5 text-fg-muted flex-shrink-0" aria-hidden="true" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default RequestFlow
