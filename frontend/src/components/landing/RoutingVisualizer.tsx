import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react'
import { cn } from '../../lib/cn'
import Badge from '../ui/Badge'

interface SimStep {
  id: number
  title: string
  subtitle: string
  badge: string
  badgeVariant: 'info' | 'brand' | 'error' | 'success'
}

const SIM_STEPS: SimStep[] = [
  {
    id: 0,
    title: '1. Request arrives at Cortex Gateway',
    subtitle: 'POST /api/v1/chat/completions · model: "auto" · Auth & Budget verified',
    badge: 'INGRESS',
    badgeVariant: 'info',
  },
  {
    id: 1,
    title: '2. Router dispatches to Gemini (primary)',
    subtitle: 'Weighted scoring selects lowest-latency cloud candidate',
    badge: 'ROUTING → GEMINI',
    badgeVariant: 'brand',
  },
  {
    id: 2,
    title: '3. Gemini faults — Circuit Breaker trips OPEN',
    subtitle: '503 timeout detected · Transient error triggers Phase 4 failover',
    badge: 'FAILOVER TRIGGERED',
    badgeVariant: 'error',
  },
  {
    id: 3,
    title: '4. Automatic reroute to Groq succeeds',
    subtitle: 'Capability-preserving fallback completes in 182ms · Zero dropped requests',
    badge: '200 OK · GROQ',
    badgeVariant: 'success',
  },
]

interface ProviderNodeConfig {
  id: 'ollama' | 'gemini' | 'groq'
  name: string
  runtime: string
  latency: string
  y: number
  icon: typeof Cpu
}

const PROVIDER_NODES: ProviderNodeConfig[] = [
  { id: 'ollama', name: 'Ollama', runtime: 'Local · $0.00/1k', latency: '280ms', y: 46, icon: Cpu },
  { id: 'gemini', name: 'Gemini', runtime: 'Cloud · Primary', latency: '350ms', y: 132, icon: Sparkles },
  { id: 'groq', name: 'Groq', runtime: 'Cloud · Fallback', latency: '182ms', y: 218, icon: Zap },
]

export function RoutingVisualizer() {
  const prefersReducedMotion = useReducedMotion()
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || prefersReducedMotion) return
    const timer = window.setInterval(() => {
      setStep(prev => (prev + 1) % SIM_STEPS.length)
    }, 2400)
    return () => window.clearInterval(timer)
  }, [paused, prefersReducedMotion])

  const current = SIM_STEPS[step]
  const geminiFailed = step >= 2
  const groqActive = step === 3
  const geminiActive = step === 1

  return (
    <div
      className="relative glass-card p-5 sm:p-6 overflow-hidden shadow-glow-brand"
      aria-label="Interactive routing and automatic failover visualization"
    >
      {/* Top control bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-brand-400" aria-hidden="true" />
          <span className="text-xs font-semibold text-fg">Live Routing Simulation</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={current.badgeVariant} dot pulse={!prefersReducedMotion && !paused} mono>
            {current.badge}
          </Badge>
          <button
            type="button"
            onClick={() => setPaused(p => !p)}
            aria-label={paused ? 'Resume routing animation' : 'Pause routing animation'}
            className="h-7 w-7 inline-flex items-center justify-center rounded-lg bg-[var(--bg-glass)] hover:bg-[var(--bg-glass-hover)] border border-[var(--border-subtle)] text-fg-secondary hover:text-fg transition-colors"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Interactive SVG Topology Canvas */}
      <div className="relative rounded-xl bg-[var(--bg-canvas)]/70 border border-[var(--border-subtle)] p-4 overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-[135px_1fr_170px] items-center gap-4 relative z-10 min-h-[260px]">
          {/* Client App Node */}
          <div className="flex flex-col items-center sm:items-start">
            <div
              className={cn(
                'w-full rounded-xl p-3 border transition-all duration-300',
                step === 0
                  ? 'bg-cyan-500/10 border-cyan-400/50 shadow-glow-cyan'
                  : 'bg-[var(--bg-glass)] border-[var(--border-subtle)]',
              )}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                <span className="text-xs font-semibold text-fg">Your App</span>
              </div>
              <p className="text-[11px] font-mono text-fg-muted leading-snug">
                model: &quot;auto&quot;
              </p>
              <p className="text-[10px] font-mono text-cyan-400 mt-1">POST /chat</p>
            </div>
          </div>

          {/* Center Gateway Node + Animated SVG Paths */}
          <div className="relative flex items-center justify-center h-[240px]">
            <svg
              viewBox="0 0 320 264"
              className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Ingress line */}
              <path
                d="M 0 132 L 96 132"
                stroke={step === 0 ? '#06b6d4' : 'rgba(148, 163, 184, 0.25)'}
                strokeWidth={step === 0 ? 2.5 : 1.5}
                strokeDasharray="4 4"
                fill="none"
              />

              {/* Gateway -> Ollama */}
              <path
                d="M 218 118 C 260 118, 270 46, 320 46"
                stroke="rgba(148, 163, 184, 0.22)"
                strokeWidth="1.5"
                fill="none"
              />

              {/* Gateway -> Gemini */}
              <path
                d="M 218 132 L 320 132"
                stroke={
                  geminiFailed
                    ? '#f43f5e'
                    : geminiActive
                      ? '#6366f1'
                      : 'rgba(148, 163, 184, 0.22)'
                }
                strokeWidth={geminiActive || geminiFailed ? 2.5 : 1.5}
                strokeDasharray={geminiFailed ? '5 4' : undefined}
                fill="none"
              />

              {/* Gateway -> Groq */}
              <path
                d="M 218 146 C 260 146, 270 218, 320 218"
                stroke={groqActive ? '#10b981' : 'rgba(148, 163, 184, 0.22)'}
                strokeWidth={groqActive ? 2.75 : 1.5}
                fill="none"
              />

              {/* Animated Ingress Packet */}
              {!prefersReducedMotion && step === 0 && (
                <motion.circle
                  r="5"
                  fill="#06b6d4"
                  initial={{ cx: 6, cy: 132, opacity: 0.4 }}
                  animate={{ cx: 94, cy: 132, opacity: 1 }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}

              {/* Animated Gemini Packet */}
              {!prefersReducedMotion && geminiActive && (
                <motion.circle
                  r="5"
                  fill="#818cf8"
                  initial={{ cx: 222, cy: 132, opacity: 0.4 }}
                  animate={{ cx: 314, cy: 132, opacity: 1 }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}

              {/* Animated Failover Packet to Groq */}
              {!prefersReducedMotion && groqActive && (
                <motion.circle
                  r="5"
                  fill="#34d399"
                  initial={{ offsetDistance: '0%', cx: 222, cy: 148 }}
                  animate={{ cx: [222, 265, 314], cy: [148, 198, 218] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
            </svg>

            {/* Gateway Core Box */}
            <div className="relative z-10 w-36 rounded-2xl p-3.5 bg-gradient-to-b from-brand-500/20 to-violet-500/10 border border-brand-500/40 text-center shadow-glow-brand">
              <div className="w-8 h-8 mx-auto mb-1.5 rounded-xl bg-brand-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-xs font-bold text-fg">Cortex Gateway</p>
              <p className="text-[10px] font-mono text-brand-400 mt-0.5">
                {step === 2 ? 'Circuit OPEN' : step === 3 ? 'Failover OK' : 'Scoring Routes'}
              </p>
            </div>
          </div>

          {/* Provider Stack */}
          <div className="space-y-2.5">
            {PROVIDER_NODES.map(node => {
              const Icon = node.icon
              const isGeminiErr = node.id === 'gemini' && geminiFailed
              const isGeminiTry = node.id === 'gemini' && geminiActive
              const isGroqWin = node.id === 'groq' && groqActive

              return (
                <div
                  key={node.id}
                  className={cn(
                    'rounded-xl px-3 py-2.5 border transition-all duration-300',
                    isGeminiErr && 'bg-rose-500/15 border-rose-500/50',
                    isGeminiTry && 'bg-brand-500/15 border-brand-400/50',
                    isGroqWin && 'bg-emerald-500/15 border-emerald-500/50',
                    !isGeminiErr &&
                      !isGeminiTry &&
                      !isGroqWin &&
                      'bg-[var(--bg-glass)] border-[var(--border-subtle)]',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={cn(
                          'w-3.5 h-3.5 flex-shrink-0',
                          isGeminiErr
                            ? 'text-rose-400'
                            : isGroqWin
                              ? 'text-emerald-400'
                              : isGeminiTry
                                ? 'text-brand-400'
                                : 'text-fg-muted',
                        )}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold text-fg truncate">{node.name}</span>
                    </div>

                    {isGeminiErr ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" aria-label="Failed" />
                    ) : isGroqWin ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" aria-label="Succeeded" />
                    ) : (
                      <span className="text-[10px] font-mono text-fg-muted">{node.latency}</span>
                    )}
                  </div>
                  <p className="text-[10px] font-mono text-fg-muted mt-0.5 truncate">
                    {isGeminiErr ? 'OPEN · Rerouting…' : isGroqWin ? '200 OK · Fallback active' : node.runtime}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Step Indicator & Manual Stepper */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-fg truncate">{current.title}</p>
          <p className="text-[11px] font-mono text-fg-muted truncate mt-0.5">{current.subtitle}</p>
        </div>

        <div className="flex items-center gap-0.5 flex-shrink-0" role="group" aria-label="Simulation steps">
          {SIM_STEPS.map(s => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setPaused(true)
                setStep(s.id)
              }}
              aria-label={`Simulation step ${s.id + 1}`}
              aria-pressed={step === s.id}
              className="group min-w-6 min-h-6 p-1 inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/80"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'block h-2 rounded-full transition-all duration-200',
                  step === s.id
                    ? 'w-6 bg-brand-500'
                    : 'w-2 bg-[var(--border-strong)] group-hover:bg-brand-400/60',
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default RoutingVisualizer
