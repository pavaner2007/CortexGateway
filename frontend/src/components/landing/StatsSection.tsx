import { useContext, useEffect, useRef, useState } from 'react'
import { MotionConfigContext, motion, useInView, useReducedMotion } from 'framer-motion'

interface StatItem {
  value: number
  label: string
  detail: string
}

const STATS: StatItem[] = [
  { value: 3, label: 'LLM Providers', detail: 'Ollama (local), Gemini, Groq' },
  { value: 6, label: 'Routing Modes', detail: 'auto, latency, cost, reliability, capability, manual' },
  { value: 7, label: 'Pipeline Layers', detail: 'Auth through normalized observability' },
  { value: 511, label: 'Automated Tests', detail: 'Verified across Phases 1–10' },
]

function AnimatedCounter({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const prefersReducedMotion = useReducedMotion()
  const motionConfig = useContext(MotionConfigContext)
  const instant = Boolean(prefersReducedMotion) || motionConfig.reducedMotion === 'always'
  const [display, setDisplay] = useState(instant ? target : 0)

  useEffect(() => {
    if (instant || !inView) return

    const durationMs = 900
    const start = performance.now()
    let rafId = 0

    function tick() {
      const progress = Math.min(1, (performance.now() - start) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(target * eased))
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [inView, target, instant])

  return (
    <span ref={ref} className="tabular-nums font-mono">
      {instant ? target : display}
    </span>
  )
}

export function StatsSection() {
  return (
    <section id="stats" className="py-16 sm:py-20 border-t border-[var(--border-subtle)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {STATS.map(stat => (
            <div key={stat.label} className="glass-card p-6 text-center">
              <p className="text-3xl sm:text-4xl font-extrabold gradient-text">
                <AnimatedCounter target={stat.value} />
              </p>
              <p className="text-sm font-semibold text-fg mt-2">{stat.label}</p>
              <p className="text-xs text-fg-muted mt-1">{stat.detail}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

export default StatsSection
