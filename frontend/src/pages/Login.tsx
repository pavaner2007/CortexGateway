import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { KeyRound, Moon, Sun } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useTheme } from '../theme/ThemeContext'
import { validateApiKey } from '../api/auth'
import { ApiRequestError } from '../api/client'
import BrandMark from '../components/layout/BrandMark'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'

export default function Login() {
  const { isAuthenticated, login } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [apiKey, setApiKey] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // Already authenticated → go to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!apiKey.trim()) return

    setError(null)
    setLoading(true)

    try {
      const me = await validateApiKey(apiKey.trim())

      if (me.role !== 'admin') {
        setError('This key does not have admin access. An admin key is required for the dashboard.')
        setLoading(false)
        return
      }

      login({
        apiKey: apiKey.trim(),
        organization_id: me.organization_id,
        team_id: me.team_id,
        api_key_id: me.api_key_id,
        role: me.role,
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.status === 401) {
          setError('Invalid API key. Please check and try again.')
        } else if (err.status === 403) {
          setError('This key does not have permission to access the admin dashboard.')
        } else {
          setError('Unable to connect to Cortex Gateway. Please check the server is running.')
        }
      } else {
        setError('Unable to connect. Please check the server.')
      }
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-canvas text-fg px-4 overflow-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid-surface opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none fixed -top-40 -right-40 w-96 h-96 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--glow-indigo), transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -bottom-40 -left-40 w-96 h-96 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--glow-cyan), transparent 70%)' }}
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        className="fixed top-4 right-4 z-20 h-9 w-9 inline-flex items-center justify-center rounded-xl bg-[var(--bg-glass)] hover:bg-[var(--bg-glass-hover)] border border-[var(--border-subtle)] transition-colors"
      >
        {theme === 'dark' ? (
          <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
        ) : (
          <Moon className="w-4 h-4 text-brand-500" aria-hidden="true" />
        )}
      </button>

      <div className="relative z-10 w-full max-w-sm animate-slide-up">
        <div className="flex flex-col items-center text-center mb-8">
          <BrandMark className="mb-3" />
          <h1 className="text-2xl font-bold text-fg tracking-tight">Cortex Gateway</h1>
          <p className="text-sm text-fg-muted mt-1">Admin Dashboard</p>
        </div>

        <Card padding="lg" glow>
          <h2 className="text-base font-semibold text-fg mb-5">Sign in with Admin Key</h2>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              id="api-key-input"
              type="password"
              label="Admin API Key"
              autoComplete="current-password"
              placeholder="cxg_…"
              mono
              leftIcon={<KeyRound className="w-4 h-4" aria-hidden="true" />}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              disabled={loading}
            />

            {error && (
              <div
                role="alert"
                className="px-3 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs"
              >
                {error}
              </div>
            )}

            <Button
              id="signin-button"
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              disabled={!apiKey.trim()}
              className="w-full"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-fg-muted mt-4">
          Internal admin dashboard — authorized personnel only
        </p>
      </div>
    </div>
  )
}
