import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Gauge,
  GitBranch,
  KeyRound,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import { cn } from '../../lib/cn'
import Badge from '../ui/Badge'

interface PipelineStage {
  id: string
  label: string
  step: string
  icon: typeof KeyRound
  summary: string
  details: string[]
  guarantee: string
}

const STAGES: PipelineStage[] = [
  {
    id: 'auth',
    label: 'Auth',
    step: '01',
    icon: KeyRound,
    summary: 'Validates Bearer cxg_ API keys via constant-time HMAC-SHA256 lookup and binds tenant RequestContext.',
    details: [
      'Resolves organization_id, team_id, api_key_id, and role via ContextVar',
      'Rejects revoked or expired keys with HTTP 401 before downstream execution',
      'Loads declarative TeamPolicy overrides from Phase 9C PolicyResolver',
    ],
    guarantee: 'Fail-closed auth · Zero key-hash exposure',
  },
  {
    id: 'rate-limit',
    label: 'Rate Limit',
    step: '02',
    icon: Gauge,
    summary: 'Executes atomic Redis Lua sliding-window counters across API key, team, and organization scopes.',
    details: [
      'Eliminates fixed-window boundary bursts with weighted two-window math',
      'Applies per-team RPM/RPH overrides from PostgreSQL when configured',
      'Returns HTTP 429 with an accurate Retry-After reset header',
    ],
    guarantee: 'Fail-open if Redis is unreachable',
  },
  {
    id: 'budget',
    label: 'Budget',
    step: '03',
    icon: Wallet,
    summary: 'Reserves estimated cost inside a PostgreSQL SELECT FOR UPDATE lock and enforces spending policy.',
    details: [
      'Pre-flight check with 1.5x safety margin prevents concurrent overspend',
      'BLOCK returns 402, WARN tags metadata, DOWNGRADE picks cheapest model',
      'Releases unused reservation and reconciles actual token spend post-call',
    ],
    guarantee: 'Lazy daily / weekly / monthly rollover',
  },
  {
    id: 'routing',
    label: 'Routing',
    step: '04',
    icon: GitBranch,
    summary: 'Scores eligible models from the live DB-backed ModelRegistry using health, success rate, latency, and cost.',
    details: [
      'Pre-filters candidates by required capabilities (vision, json, code, tools)',
      'Evaluates semantic cache hits and Phase 9D A/B / canary arm assignments',
      'Matches bare Ollama tags like llama3.2 against live installed runtimes',
    ],
    guarantee: '6 routing modes · Deterministic tie-breaking',
  },
  {
    id: 'reliability',
    label: 'Reliability',
    step: '05',
    icon: RefreshCw,
    summary: 'Wraps execution with total request deadlines, transient-only retries, and per-provider circuit breakers.',
    details: [
      'Fast-fails 4xx client errors without wasting retries or tripping breakers',
      'Applies exponential backoff with randomized jitter on 5xx / timeouts',
      'Falls back to the next-best compatible candidate when retries exhaust',
    ],
    guarantee: 'CLOSED → OPEN → HALF_OPEN state machine',
  },
  {
    id: 'provider',
    label: 'Provider',
    step: '06',
    icon: Cpu,
    summary: 'Invokes the normalized BaseLLMProvider adapter for Ollama, Gemini, or Groq under provider timeouts.',
    details: [
      'Translates unified ChatCompletionRequest into provider-native payloads',
      'Normalizes prompt/completion/total token counts and 8 typed error codes',
      'Zero cloud keys required when routing locally to Ollama',
    ],
    guarantee: 'Provider-agnostic adapter boundary',
  },
  {
    id: 'response',
    label: 'Response',
    step: '07',
    icon: CheckCircle2,
    summary: 'Returns normalized completion JSON with full routing, cost, cache, and reliability metadata.',
    details: [
      'Includes selected_provider, latency_ms, actual_cost, and failover flags',
      'Persists a non-blocking RequestLog row and updates Prometheus metrics',
      'Propagates X-Request-ID and optional OpenTelemetry trace context',
    ],
    guarantee: 'Non-fatal observability writes',
  },
]

export function PipelineSection() {
  const [activeId, setActiveId] = useState<string>(STAGES[0].id)
  const active = STAGES.find(s => s.id === activeId) ?? STAGES[0]
  const ActiveIcon = active.icon

  return (
    <section id="pipeline" className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-2">
            How It Works
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-fg tracking-tight">
            Seven deterministic stages on every request
          </h2>
          <p className="text-sm sm:text-base text-fg-secondary mt-3">
            Hover or select any stage in the request lifecycle to inspect what happens under the hood.
          </p>
        </motion.div>

        {/* Horizontal Interactive Step Strip */}
        <div
          className="flex flex-wrap items-center justify-center gap-2 mb-8"
          role="tablist"
          aria-label="Request pipeline stages"
        >
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon
            const isSelected = stage.id === active.id
            return (
              <div key={stage.id} className="flex items-center gap-2">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveId(stage.id)}
                  onFocus={() => setActiveId(stage.id)}
                  onClick={() => setActiveId(stage.id)}
                  className={cn(
                    'inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all duration-150',
                    isSelected
                      ? 'bg-brand-500/20 text-fg border-brand-400/60 shadow-glow-brand'
                      : 'bg-[var(--bg-glass)] text-fg-secondary border-[var(--border-subtle)] hover:text-fg hover:border-[var(--border-strong)]',
                  )}
                >
                  <Icon
                    className={cn('w-3.5 h-3.5', isSelected ? 'text-brand-400' : 'text-fg-muted')}
                    aria-hidden="true"
                  />
                  <span>{stage.label}</span>
                </button>
                {idx < STAGES.length - 1 && (
                  <ArrowRight className="hidden sm:block w-3.5 h-3.5 text-fg-muted" aria-hidden="true" />
                )}
              </div>
            )
          })}
        </div>

        {/* Interactive Stage Inspector Panel */}
        <div
          role="tabpanel"
          aria-label={`${active.label} stage details`}
          className="glass-card p-6 sm:p-8 max-w-4xl mx-auto shadow-glow-brand"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400">
                  <ActiveIcon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-[11px] font-mono text-brand-400">STAGE {active.step}</span>
                  <h3 className="text-lg font-bold text-fg">{active.label}</h3>
                </div>
              </div>
              <p className="text-sm text-fg-secondary leading-relaxed">{active.summary}</p>
              <Badge variant="info" mono>
                {active.guarantee}
              </Badge>
            </div>

            <div className="md:col-span-7 rounded-xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted mb-3">
                Execution Behavior
              </p>
              <ul className="space-y-3">
                {active.details.map(detail => (
                  <li key={detail} className="flex items-start gap-2.5 text-sm text-fg-secondary">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PipelineSection
