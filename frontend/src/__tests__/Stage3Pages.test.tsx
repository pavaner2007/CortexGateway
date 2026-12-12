import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { AuthProvider } from '../auth/AuthContext'
import { ThemeProvider } from '../theme/ThemeContext'
import { TooltipProvider } from '../components/ui/Tooltip'
import { SESSION_KEY } from '../types/auth'
import Dashboard from '../pages/Dashboard'
import Providers from '../pages/Providers'
import Teams from '../pages/Teams'
import Budgets from '../pages/Budgets'
import Analytics from '../pages/Analytics'
import Logs from '../pages/Logs'
import { getRequests } from '../api/analytics'

vi.mock('../api/health', () => ({
  fetchHealth: vi.fn().mockResolvedValue({
    status: 'healthy',
    database: 'connected',
    redis: 'connected',
    version: '1.0.0',
  }),
}))

vi.mock('../api/analytics', () => ({
  getTimeseries: vi.fn().mockResolvedValue({
    bucket: 'hour',
    data: [
      {
        timestamp: '2026-12-10T10:00:00Z',
        request_count: 42,
        success_count: 40,
        error_count: 2,
        total_cost: 0.0125,
        avg_latency_ms: 210,
      },
    ],
  }),
  getCosts: vi.fn().mockResolvedValue({
    group_by: 'provider',
    from: null,
    to: null,
    data: [
      { group_key: 'groq', total_cost: 0.01, request_count: 30, total_tokens: 1500 },
      { group_key: 'ollama', total_cost: 0, request_count: 12, total_tokens: 600 },
    ],
  }),
  getLatency: vi.fn().mockResolvedValue({
    data: [
      {
        provider: 'groq',
        request_count: 30,
        avg_latency_ms: 185,
        p50_latency_ms: 160,
        p95_latency_ms: 280,
        p99_latency_ms: 340,
      },
    ],
  }),
  getErrors: vi.fn().mockResolvedValue({
    data: [{ provider: 'groq', error_code: 'TIMEOUT', count: 2 }],
  }),
  getFallbacks: vi.fn().mockResolvedValue({
    data: [{ from_provider: 'gemini', to_provider: 'groq', count: 1 }],
  }),
  getBudgetEvents: vi.fn().mockResolvedValue({
    data: [{ budget_action: 'WARN', budget_policy_applied: 'WARN', event_count: 1 }],
  }),
  getRequests: vi.fn().mockResolvedValue({
    data: [
      {
        request_id: 'req-001',
        team_id: 'team-1',
        organization_id: 'org-1',
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        routing_mode: 'auto',
        status: 'success',
        http_status_code: 200,
        latency_ms: 145,
        prompt_tokens: 20,
        completion_tokens: 30,
        total_tokens: 50,
        estimated_cost: 0.0001,
        actual_cost: 0.00009,
        retry_count: 1,
        failover_triggered: true,
        failover_from_provider: 'gemini',
        failover_to_provider: 'groq',
        circuit_breaker_state: 'CLOSED',
        budget_policy_applied: 'WARN',
        budget_action: 'WARN',
        error_code: null,
        trace_id: 'trace-xyz',
        cache_hit: false,
        experiment_id: 'exp-canary',
        experiment_arm: 'variant-b',
        guardrail_action: 'warn',
        created_at: '2026-12-10T10:15:00Z',
      },
    ],
    pagination: { page: 1, page_size: 50, total: 1 },
  }),
  getProviders: vi.fn().mockResolvedValue({
    providers: [
      { name: 'ollama', enabled: true, available: true },
      { name: 'gemini', enabled: false, available: false },
      { name: 'groq', enabled: true, available: true },
    ],
  }),
  getProviderModels: vi.fn().mockResolvedValue({
    provider: 'ollama',
    models: ['llama3.2:3b', 'mistral:latest'],
  }),
}))

vi.mock('../api/teams', () => ({
  listTeams: vi.fn().mockResolvedValue({
    teams: [
      {
        id: 'team-1',
        organization_id: 'org-1',
        name: 'Engineering',
        slug: 'engineering',
        created_at: '2026-12-01T00:00:00Z',
        updated_at: '2026-12-01T00:00:00Z',
      },
      {
        id: 'team-2',
        organization_id: 'org-1',
        name: 'Research',
        slug: 'research',
        created_at: '2026-12-02T00:00:00Z',
        updated_at: '2026-12-02T00:00:00Z',
      },
    ],
  }),
  listApiKeys: vi.fn().mockResolvedValue({
    keys: [
      {
        id: 'k-1',
        name: 'dev-admin',
        key_prefix: 'cxg_abc123',
        role: 'admin',
        expires_at: null,
        revoked_at: null,
        created_at: '2026-12-01T00:00:00Z',
        last_used_at: null,
      },
    ],
  }),
  createApiKey: vi.fn().mockResolvedValue({
    id: 'k-2',
    name: 'ci-key',
    key: 'cxg_created_secret_once',
    key_prefix: 'cxg_created',
    role: 'member',
    expires_at: null,
    created_at: '2026-12-10T00:00:00Z',
  }),
  revokeApiKey: vi.fn().mockResolvedValue({}),
}))

vi.mock('../api/budgets', () => ({
  getBudget: vi.fn().mockResolvedValue({
    id: 'b-1',
    team_id: 'team-1',
    period: 'monthly',
    limit_amount: 100,
    current_usage: 75,
    remaining_amount: 25,
    usage_percentage: 75,
    policy: 'WARN',
    enabled: true,
    period_start: '2026-12-01T00:00:00Z',
    period_end: '2026-12-31T23:59:59Z',
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z',
  }),
  updateBudget: vi.fn().mockResolvedValue({}),
  createBudget: vi.fn().mockResolvedValue({}),
  deleteBudget: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('../api/rateLimits', () => ({
  getRateLimits: vi.fn().mockResolvedValue({
    team_id: 'team-1',
    override_requests_per_minute: 200,
    override_requests_per_hour: null,
    global_requests_per_minute: 500,
    global_requests_per_hour: null,
    effective_requests_per_minute: 200,
    effective_requests_per_hour: null,
  }),
  setRateLimits: vi.fn().mockResolvedValue({}),
  deleteRateLimits: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('../api/policy', () => ({
  getTeamPolicy: vi.fn().mockResolvedValue({
    team_id: 'team-1',
    source: 'global',
    updated_at: null,
    policy: {
      routing: { strategy: 'auto' },
      fallback: { enabled: true },
      budget: { action: 'BLOCK' },
      cache: { enabled: false },
      guardrails: { max_prompt_length: null, pii_detection: 'off', injection_detection: 'off' },
    },
  }),
  updateTeamPolicy: vi.fn().mockResolvedValue({}),
  deleteTeamPolicy: vi.fn().mockResolvedValue(undefined),
}))

function renderPage(ui: ReactNode) {
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      apiKey: 'cxg_admin_test',
      organization_id: 'org-1',
      team_id: 'team-1',
      api_key_id: 'k-1',
      role: 'admin',
    }),
  )
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <ThemeProvider>
        <MotionConfig reducedMotion="always">
          <TooltipProvider>
            <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <AuthProvider>{ui}</AuthProvider>
            </MemoryRouter>
          </TooltipProvider>
        </MotionConfig>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

describe('Stage 3 Admin Pages', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('Dashboard renders live indicator, KPI values, chart mode switch, and provider health tiles', async () => {
    const user = userEvent.setup()
    renderPage(<Dashboard />)

    expect(await screen.findByText('Live · 30s')).toBeInTheDocument()
    expect(await screen.findByText('42')).toBeInTheDocument()
    expect(screen.getByText('Live Provider Health')).toBeInTheDocument()
    expect(screen.getByText('ollama')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cost' }))
    expect(screen.getByText('Cost Over Time')).toBeInTheDocument()
  })

  it('Providers displays circuit breaker badges and latency metrics', async () => {
    vi.mocked(getRequests).mockResolvedValueOnce({
      data: [
        {
          request_id: 'req-001',
          team_id: 'team-1',
          organization_id: 'org-1',
          provider: 'groq',
          model: 'llama-3.3-70b-versatile',
          routing_mode: 'auto',
          status: 'success',
          http_status_code: 200,
          latency_ms: 145,
          prompt_tokens: 20,
          completion_tokens: 30,
          total_tokens: 50,
          estimated_cost: 0.0001,
          actual_cost: 0.00009,
          retry_count: 1,
          failover_triggered: false,
          failover_from_provider: null,
          failover_to_provider: null,
          circuit_breaker_state: 'CLOSED',
          budget_policy_applied: null,
          budget_action: null,
          error_code: null,
          trace_id: 'trace-xyz',
          cache_hit: false,
          experiment_id: null,
          experiment_arm: null,
          guardrail_action: null,
          created_at: '2026-12-10T10:15:00Z',
        },
        {
          request_id: 'req-002',
          team_id: 'team-1',
          organization_id: 'org-1',
          provider: 'gemini',
          model: 'gemini-2.5-flash',
          routing_mode: 'auto',
          status: 'error',
          http_status_code: 503,
          latency_ms: 50,
          prompt_tokens: 10,
          completion_tokens: 0,
          total_tokens: 10,
          estimated_cost: 0,
          actual_cost: 0,
          retry_count: 0,
          failover_triggered: false,
          failover_from_provider: null,
          failover_to_provider: null,
          circuit_breaker_state: 'OPEN',
          budget_policy_applied: null,
          budget_action: null,
          error_code: 'CIRCUIT_OPEN',
          trace_id: 'trace-open',
          cache_hit: false,
          experiment_id: null,
          experiment_arm: null,
          guardrail_action: null,
          created_at: '2026-12-10T10:14:00Z',
        },
      ],
      pagination: { page: 1, page_size: 50, total: 2 },
    })

    renderPage(<Providers />)

    expect(await screen.findByText('ollama')).toBeInTheDocument()
    expect(screen.getByText('CLOSED')).toBeInTheDocument()
    expect(screen.getByText('OPEN')).toBeInTheDocument()
    expect(screen.getByText('Unknown')).toBeInTheDocument()
    expect(screen.getAllByText('Enabled').length).toBeGreaterThan(0)
    expect(screen.getByText('Disabled')).toBeInTheDocument()
    expect(screen.getByText('Latency Comparison (last 24h)')).toBeInTheDocument()
  })

  it('Providers shows Unknown circuit state with explanatory tooltip when no recent logs exist', async () => {
    const user = userEvent.setup()
    vi.mocked(getRequests).mockResolvedValueOnce({
      data: [],
      pagination: { page: 1, page_size: 50, total: 0 },
    })

    renderPage(<Providers />)

    expect(await screen.findByText('ollama')).toBeInTheDocument()
    expect(screen.getAllByText('Unknown')).toHaveLength(3)
    expect(screen.queryByText('CLOSED')).not.toBeInTheDocument()
    expect(screen.queryByText('OPEN')).not.toBeInTheDocument()

    const unknownBtn = screen.getByRole('button', { name: 'ollama circuit breaker state unknown' })
    await user.hover(unknownBtn)
    expect(
      (await screen.findAllByText('No recent request logs recorded a circuit breaker state for this provider.')).length,
    ).toBeGreaterThan(0)
  })

  it('Teams filters table and opens slide-over drawer with API key creation and policy tab', async () => {
    const user = userEvent.setup()
    renderPage(<Teams />)

    expect(await screen.findByText('Engineering')).toBeInTheDocument()
    expect(screen.getByText('Research')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Filter teams'), 'Eng')
    expect(screen.queryByText('Research')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Inspect' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()

    // Create new key and verify one-time reveal
    await user.click(screen.getByRole('button', { name: /new key/i }))
    await user.type(screen.getByLabelText('Key Name'), 'ci-key')
    await user.click(screen.getByRole('button', { name: 'Create Key' }))
    expect(await screen.findByText('cxg_created_secret_once')).toBeInTheDocument()

    // Switch to Policy tab
    await user.click(screen.getByRole('tab', { name: 'Policy' }))
    expect(await screen.findByText('global default')).toBeInTheDocument()
  })

  it('Budgets renders radial gauge percentages and policy badges', async () => {
    renderPage(<Budgets />)

    expect((await screen.findAllByText('75%')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('WARN').length).toBeGreaterThan(0)
  })

  it('Analytics renders group-by toggles and CSV export buttons', async () => {
    const user = userEvent.setup()
    renderPage(<Analytics />)

    expect(await screen.findByText('Cost Analytics')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'model' }))
    expect(screen.getAllByRole('button', { name: /export csv/i })[0]).toBeEnabled()
  })

  it('Logs renders sortable columns and opens detail drawer with Request Execution Path', async () => {
    const user = userEvent.setup()
    renderPage(<Logs />)

    expect(await screen.findByText('llama-3.3-70b-versatile')).toBeInTheDocument()

    // Sort by latency
    await user.click(screen.getByRole('button', { name: 'Latency' }))

    // Open row detail drawer
    await user.click(screen.getByText('llama-3.3-70b-versatile'))
    expect(await screen.findByText('Request Execution Path')).toBeInTheDocument()
    expect(screen.getAllByText('gemini → groq').length).toBeGreaterThan(0)
    expect(screen.getByText('exp-canary · variant-b')).toBeInTheDocument()
  })

  it('Logs detail drawer opens via keyboard Enter and Space on interactive row', async () => {
    const user = userEvent.setup()
    renderPage(<Logs />)

    await screen.findByText('llama-3.3-70b-versatile')
    const rowButton = screen.getByRole('button', { name: /llama-3\.3-70b-versatile/i })
    expect(rowButton).toHaveAttribute('tabindex', '0')

    rowButton.focus()
    await user.keyboard('{Enter}')
    expect(await screen.findByText('Request Execution Path')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    rowButton.focus()
    await user.keyboard(' ')
    expect(await screen.findByText('Request Execution Path')).toBeInTheDocument()
  })
})
