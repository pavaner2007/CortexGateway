import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { AuthProvider } from '../auth/AuthContext'
import { ThemeProvider } from '../theme/ThemeContext'
import { TooltipProvider } from '../components/ui/Tooltip'
import { SESSION_KEY } from '../types/auth'
import { ApiRequestError } from '../api/client'
import Playground from '../pages/Playground'

vi.mock('../api/health', () => ({
  fetchHealth: vi.fn().mockResolvedValue({
    status: 'healthy',
    database: 'connected',
    redis: 'connected',
    version: '1.0.0',
  }),
}))

vi.mock('../api/analytics', () => ({
  getProviders: vi.fn().mockResolvedValue({
    providers: [
      { name: 'ollama', enabled: true, available: true },
      { name: 'groq', enabled: true, available: true },
    ],
  }),
}))

vi.mock('../api/chat', () => ({
  listRegisteredModels: vi.fn().mockResolvedValue({
    total: 2,
    models: [
      {
        id: 'm-1',
        provider: 'ollama',
        model_name: 'llama3.2:3b',
        display_name: 'LLaMA 3.2 3B',
        input_cost_per_1k: 0,
        output_cost_per_1k: 0,
        capabilities: ['text', 'code'],
        context_window: 8192,
        baseline_latency_ms: 280,
        enabled: true,
      },
      {
        id: 'm-2',
        provider: 'groq',
        model_name: 'llama-3.3-70b-versatile',
        display_name: 'LLaMA 3.3 70B',
        input_cost_per_1k: 0.00059,
        output_cost_per_1k: 0.00079,
        capabilities: ['text', 'code', 'json'],
        context_window: 128000,
        baseline_latency_ms: 180,
        enabled: true,
      },
    ],
  }),
  sendChatCompletion: vi.fn(),
}))

import { sendChatCompletion } from '../api/chat'

function renderPlayground(ui: ReactNode) {
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      apiKey: 'cxg_admin_playground_test',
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
            <MemoryRouter
              initialEntries={['/playground']}
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              <AuthProvider>{ui}</AuthProvider>
            </MemoryRouter>
          </TooltipProvider>
        </MotionConfig>
      </ThemeProvider>
    </QueryClientProvider>,
  )
}

describe('Stage 4 Playground Page', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('sends chat completion with configured parameters and renders response + visual telemetry', async () => {
    const user = userEvent.setup()
    const mockSend = vi.mocked(sendChatCompletion)
    mockSend.mockResolvedValueOnce({
      id: 'ctx_123456',
      object: 'chat.completion',
      created: 1797000000,
      provider: 'groq',
      model: 'llama-3.3-70b-versatile',
      choices: [
        {
          index: 0,
          message: { role: 'assistant', content: 'Circuit breakers prevent cascading failures.' },
          finish_reason: 'stop',
        },
      ],
      usage: { prompt_tokens: 18, completion_tokens: 24, total_tokens: 42 },
      metadata: {
        request_id: 'req-pg-001',
        latency_ms: 164,
        routing_mode: 'lowest_latency',
        selected_provider: 'groq',
        selected_model: 'llama-3.3-70b-versatile',
        original_provider: 'gemini',
        failover_triggered: true,
        retry_count: 1,
        failover_attempts: 1,
        circuit_breaker_state: 'CLOSED',
        estimated_cost: 0.00004,
        actual_cost: 0.000033,
        remaining_budget: null,
        budget_warning: false,
        budget_downgraded: false,
        rate_limit_remaining: 99,
        cache_hit: true,
        experiment_id: null,
        experiment_version: null,
        experiment_arm: null,
      },
    })

    renderPlayground(<Playground />)

    expect(await screen.findByText('Ready to test Cortex Gateway')).toBeInTheDocument()

    // Select routing mode & provider & model & temperature
    await user.selectOptions(screen.getByLabelText('Routing Mode'), 'lowest_latency')
    await user.selectOptions(screen.getByLabelText('Provider'), 'groq')
    await user.clear(screen.getByLabelText('Model'))
    await user.type(screen.getByLabelText('Model'), 'llama-3.3-70b-versatile')
    fireEvent.change(screen.getByLabelText('Temperature'), { target: { value: '0.3' } })

    const maxTokensInput = screen.getByLabelText('Max Tokens')
    await user.clear(maxTokensInput)
    await user.type(maxTokensInput, '256')

    await user.click(screen.getByRole('button', { name: 'json' }))

    const promptBox = screen.getByLabelText('User Prompt')
    await user.clear(promptBox)
    await user.type(promptBox, 'Test failover telemetry')

    await user.click(screen.getByRole('button', { name: /send request/i }))

    await waitFor(() => {
      expect(mockSend).toHaveBeenCalledWith(
        expect.objectContaining({
          provider: 'groq',
          model: 'llama-3.3-70b-versatile',
          routing_mode: 'lowest_latency',
          temperature: 0.3,
          max_tokens: 256,
          required_capabilities: ['json'],
        }),
      )
    })

    expect(
      await screen.findByText('Circuit breakers prevent cascading failures.'),
    ).toBeInTheDocument()
    expect(screen.getAllByText('164ms').length).toBeGreaterThan(0)
    expect(screen.getByText('42')).toBeInTheDocument()
    expect(screen.getByText('$0.000033')).toBeInTheDocument()
    expect(screen.getByText('Cache HIT')).toBeInTheDocument()
    expect(screen.getByText('Failover: gemini → groq')).toBeInTheDocument()
    expect(screen.getByText('CB: CLOSED')).toBeInTheDocument()
    expect(screen.getByText('Session History (1)')).toBeInTheDocument()

    // Toggle raw JSON view
    await user.click(screen.getByRole('button', { name: /raw json/i }))
    expect(screen.getByText(/"request_id": "req-pg-001"/)).toBeInTheDocument()
  })

  it('displays gateway error alert when chat completion fails (e.g., budget or guardrail block)', async () => {
    const user = userEvent.setup()
    vi.mocked(sendChatCompletion).mockRejectedValueOnce(
      new ApiRequestError(402, 'BUDGET_EXCEEDED', 'Monthly team budget exceeded.'),
    )

    renderPlayground(<Playground />)

    await user.click(screen.getByRole('button', { name: /send request/i }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('HTTP 402 · BUDGET_EXCEEDED')
    expect(alert).toHaveTextContent('Monthly team budget exceeded.')
  })
})
