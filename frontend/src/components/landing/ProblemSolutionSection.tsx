import { motion } from 'framer-motion'
import { AlertCircle, ArrowRight, CheckCircle2, Layers, Unplug } from 'lucide-react'

const BEFORE_POINTS = [
  'Separate SDKs, auth headers, and token schemas per provider',
  'Hardcoded API keys scattered across microservices',
  'Provider outages or 429s fail straight through to end users',
  'No per-team spend caps, rate limits, or centralized audit logs',
]

const AFTER_POINTS = [
  'Single normalized API endpoint with 6 intelligent routing modes',
  'Centralized HMAC-hashed cxg_ keys with org/team RBAC isolation',
  'Circuit breakers + capability-preserving failover across providers',
  'Atomic team budgets, Redis sliding-window limits, and full analytics',
]

export function ProblemSolutionSection() {
  return (
    <section className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-2">
            Why Cortex Gateway
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-fg tracking-tight">
            Replace fragile direct wiring with one resilient control plane
          </h2>
          <p className="text-sm sm:text-base text-fg-secondary mt-3">
            Stop duplicating retry loops, pricing tables, and key management inside every application.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-11 gap-6 items-stretch">
          {/* Before */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 glass-card p-6 border-rose-500/20"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400">
                <Unplug className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-rose-400">
                  Before
                </span>
                <h3 className="text-base font-semibold text-fg">Apps wired directly to providers</h3>
              </div>
            </div>

            <ul className="space-y-3">
              {BEFORE_POINTS.map(point => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-fg-secondary">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Center Arrow */}
          <div className="lg:col-span-1 flex items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400 rotate-90 lg:rotate-0">
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </div>
          </div>

          {/* After */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 glass-card p-6 border-emerald-500/25 shadow-glow-brand"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                <Layers className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                  After
                </span>
                <h3 className="text-base font-semibold text-fg">One intelligent AI gateway</h3>
              </div>
            </div>

            <ul className="space-y-3">
              {AFTER_POINTS.map(point => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-fg-secondary">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default ProblemSolutionSection
