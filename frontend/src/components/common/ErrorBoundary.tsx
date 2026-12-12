import { Component, type ReactNode, type ErrorInfo } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Do NOT log error to console — may contain sensitive request context
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="flex flex-col items-center justify-center min-h-screen text-center p-8 bg-canvas text-fg">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center mb-6">
            <AlertTriangle className="w-8 h-8 text-rose-400" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-fg mb-2">Something went wrong</h1>
          <p className="text-fg-muted text-sm mb-6 max-w-sm">
            An unexpected error occurred. Your session data is intact.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-brand-500/15 text-brand-400 border border-brand-500/30 rounded-xl hover:bg-brand-500/25 transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Try again
            </button>
            <a
              href="/dashboard"
              className="px-4 py-2 text-sm font-medium text-fg-secondary border border-[var(--border-subtle)] rounded-xl hover:bg-[var(--bg-glass-hover)] transition-colors"
            >
              Return to Dashboard
            </a>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
