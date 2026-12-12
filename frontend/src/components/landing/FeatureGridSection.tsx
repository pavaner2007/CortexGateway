import { motion } from 'framer-motion'
import {
  Activity,
  DatabaseZap,
  FlaskConical,
  Gauge,
  GitBranch,
  KeyRound,
  RefreshCcwDot,
  ShieldAlert,
  Wallet,
} from 'lucide-react'

const FEATURES = [
  {
    title: 'Intelligent Routing',
    description:
      'Six scoring modes (auto, lowest_latency, lowest_cost, best_available, capability_based, manual) with deterministic tie-breaking.',
    icon: GitBranch,
    tag: 'Phase 3',
  },
  {
    title: 'Automatic Failover & Circuit Breakers',
    description:
      'Per-provider timeouts, exponential backoff with jitter, 3-state circuit breakers (CLOSED/OPEN/HALF_OPEN), and capability-preserving fallback.',
    icon: RefreshCcwDot,
    tag: 'Phase 4',
  },
  {
    title: 'Cost & Budget Control',
    description:
      'Atomic PostgreSQL SELECT FOR UPDATE budget reservations with daily/weekly/monthly rollovers and BLOCK, WARN, or DOWNGRADE policies.',
    icon: Wallet,
    tag: 'Phase 6',
  },
  {
    title: 'Rate Limiting',
    description:
      'Redis Lua-atomic sliding-window counters across API key, team, and organization scopes with per-team overrides and Retry-After headers.',
    icon: Gauge,
    tag: 'Phase 6',
  },
  {
    title: 'Semantic Caching',
    description:
      'Redis-backed vector similarity lookup using configurable cosine thresholds to return repeated prompt answers in milliseconds.',
    icon: DatabaseZap,
    tag: 'Phase 9B',
  },
  {
    title: 'Guardrails',
    description:
      'Pluggable pre-flight checks for prompt injection, PII detection (warn/block/redact), and maximum prompt length per team policy.',
    icon: ShieldAlert,
    tag: 'Phase 9E',
  },
  {
    title: 'A/B Testing & Canary',
    description:
      'Stateless SHA-256 hash bucketing across weighted provider/model arms for deterministic A/B experiments and canary rollouts.',
    icon: FlaskConical,
    tag: 'Phase 9D',
  },
  {
    title: 'Observability & Analytics',
    description:
      'Persistent request logs, 9 Prometheus metrics at /metrics, opt-in OpenTelemetry tracing, and 7 org-scoped analytics endpoints.',
    icon: Activity,
    tag: 'Phase 7',
  },
  {
    title: 'Multi-tenant Teams & API Keys',
    description:
      'Org → Team → Key hierarchy with CSPRNG cxg_ keys, HMAC-SHA256 peppered hashes, role-based access control, and one-time key reveal.',
    icon: KeyRound,
    tag: 'Phase 5',
  },
]

export function FeatureGridSection() {
  return (
    <section id="features" className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-2">
            Platform Capabilities
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-fg tracking-tight">
            Everything required to run LLMs in production
          </h2>
          <p className="text-sm sm:text-base text-fg-secondary mt-3">
            Built across 10 modular phases — every layer is observable, policy-driven, and resilient.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon
            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.25) }}
                whileHover={{ y: -4 }}
                className="glass-card p-6 hover:border-brand-500/40 hover:bg-[var(--bg-glass-hover)] transition-colors duration-200 flex flex-col"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/25 flex items-center justify-center text-brand-400">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-mono text-fg-muted px-2 py-0.5 rounded-full bg-[var(--bg-glass)] border border-[var(--border-subtle)]">
                    {feature.tag}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-fg mb-2">{feature.title}</h3>
                <p className="text-sm text-fg-secondary leading-relaxed">{feature.description}</p>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default FeatureGridSection
