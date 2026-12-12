import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Code2, Cpu, Sparkles, Zap } from 'lucide-react'
import Button from '../ui/Button'
import RoutingVisualizer from './RoutingVisualizer'

const PROVIDERS = [
  {
    name: 'Ollama (Local)',
    detail: 'Self-hosted models · Zero token cost',
    icon: Cpu,
    accent: 'text-emerald-400',
  },
  {
    name: 'Gemini',
    detail: 'Multimodal & long-context cloud',
    icon: Sparkles,
    accent: 'text-brand-400',
  },
  {
    name: 'Groq',
    detail: 'Ultra-low-latency LPU inference',
    icon: Zap,
    accent: 'text-cyan-400',
  },
]

export function HeroSection() {
  return (
    <section id="top" className="relative pt-14 pb-16 sm:pt-20 sm:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-brand-500/10 border border-brand-500/30 text-brand-400">
              <span className="status-dot status-dot--healthy" aria-hidden="true" />
              <span>Production-ready Multi-LLM Infrastructure</span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[3.4rem] font-extrabold tracking-tight leading-[1.08] text-fg">
              One Gateway. Every LLM.{' '}
              <span className="gradient-text">Intelligent Routing.</span>
            </h1>

            <p className="text-base sm:text-lg text-fg-secondary leading-relaxed max-w-xl">
              Route every prompt across cloud and local models through a single unified API — with
              circuit-breaker failover, atomic team budgets, sliding-window rate limits, semantic
              caching, and guardrails built in.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/dashboard">
                <Button
                  variant="primary"
                  size="lg"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Open Dashboard
                </Button>
              </Link>

              <a
                href="https://github.com/pavaner2007/CortexGateway"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="outline"
                  size="lg"
                  leftIcon={<Code2 className="w-4 h-4" />}
                >
                  View on GitHub
                </Button>
              </a>
            </div>
          </motion.div>

          {/* Animated Routing Centerpiece */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <RoutingVisualizer />
          </motion.div>
        </div>

        {/* Provider Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-14 pt-8 border-t border-[var(--border-subtle)]"
        >
          <p className="text-[11px] font-semibold uppercase tracking-widest text-fg-muted text-center mb-5">
            Unified Adapters Across Cloud &amp; Local Runtimes
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PROVIDERS.map(provider => {
              const Icon = provider.icon
              return (
                <div
                  key={provider.name}
                  className="glass-card px-4 py-3.5 flex items-center gap-3 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-[var(--bg-glass)] border border-[var(--border-subtle)] flex items-center justify-center flex-shrink-0">
                    <Icon className={`w-4 h-4 ${provider.accent}`} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-fg">{provider.name}</p>
                    <p className="text-xs text-fg-muted truncate">{provider.detail}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default HeroSection
