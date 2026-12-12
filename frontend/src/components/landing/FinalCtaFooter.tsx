import { Link } from 'react-router-dom'
import { ArrowRight, Code2 } from 'lucide-react'
import BrandMark from '../layout/BrandMark'
import Button from '../ui/Button'

export function FinalCtaFooter() {
  return (
    <>
      <section className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative glass-card p-8 sm:p-12 text-center overflow-hidden shadow-glow-brand">
            <div
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full blur-3xl opacity-60"
              style={{ background: 'radial-gradient(circle, var(--glow-indigo), transparent 70%)' }}
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-fg tracking-tight">
                Take control of your multi-LLM traffic today
              </h2>
              <p className="text-sm sm:text-base text-fg-secondary">
                Inspect live provider health, manage team keys and budgets, and trace every gateway
                request from the Admin Dashboard.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link to="/dashboard">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Open Dashboard
                  </Button>
                </Link>
                <a
                  href="https://github.com/pavaner2007/CortexGateway"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="lg" leftIcon={<Code2 className="w-4 h-4" />}>
                    View on GitHub
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border-subtle)] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandMark />
            <span className="text-xs text-fg-muted">
              One Gateway. Every LLM. Intelligent Routing.
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs text-fg-secondary">
            <Link to="/dashboard" className="hover:text-fg transition-colors">
              Dashboard
            </Link>
            <Link to="/login" className="hover:text-fg transition-colors">
              Admin Sign In
            </Link>
            <a
              href="https://github.com/pavaner2007/CortexGateway"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fg transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}

export default FinalCtaFooter
