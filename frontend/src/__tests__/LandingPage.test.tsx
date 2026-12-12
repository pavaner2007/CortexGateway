import { describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { ThemeProvider } from '../theme/ThemeContext'
import Landing from '../pages/Landing'

function renderLanding() {
  return render(
    <ThemeProvider>
      <MotionConfig reducedMotion="always">
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Landing />
        </MemoryRouter>
      </MotionConfig>
    </ThemeProvider>,
  )
}

describe('Landing Page', () => {
  it('renders hero headline, CTAs, providers, and interactive routing visualizer', async () => {
    const user = userEvent.setup()
    renderLanding()

    expect(
      screen.getByRole('heading', { name: /one gateway\. every llm\./i }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /open dashboard/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /view on github/i }).length).toBeGreaterThan(0)

    expect(screen.getByText('Ollama (Local)')).toBeInTheDocument()
    expect(screen.getAllByText('Gemini').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Groq').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Simulation step 3' }))
    expect(screen.getByText('FAILOVER TRIGGERED')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Simulation step 4' }))
    expect(screen.getByText('200 OK · GROQ')).toBeInTheDocument()
  })

  it('renders lazy sections, interactive pipeline stages, stats, and code tabs', async () => {
    const user = userEvent.setup()
    renderLanding()

    // Wait for lazy-loaded sections to resolve
    await waitFor(() => {
      expect(screen.getByText('Intelligent Routing')).toBeInTheDocument()
    })

    // Verify all 9 features
    for (const title of [
      'Intelligent Routing',
      'Automatic Failover & Circuit Breakers',
      'Cost & Budget Control',
      'Rate Limiting',
      'Semantic Caching',
      'Guardrails',
      'A/B Testing & Canary',
      'Observability & Analytics',
      'Multi-tenant Teams & API Keys',
    ]) {
      expect(screen.getByText(title)).toBeInTheDocument()
    }

    // Verify interactive pipeline tabs
    await user.click(screen.getByRole('tab', { name: 'Budget' }))
    expect(screen.getByText('STAGE 03')).toBeInTheDocument()
    expect(screen.getByText(/Lazy daily \/ weekly \/ monthly rollover/i)).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Reliability' }))
    expect(screen.getByText('STAGE 05')).toBeInTheDocument()

    // Verify honest stats (wait for count-up animation to settle)
    await waitFor(
      () => {
        expect(screen.getByText('511')).toBeInTheDocument()
      },
      { timeout: 2500 },
    )
    expect(screen.getByText('Automated Tests')).toBeInTheDocument()

    // Verify code snippet tabs
    await user.click(screen.getByRole('tab', { name: 'Python' }))
    expect(screen.getByText(/import httpx/i)).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'JavaScript' }))
    expect(screen.getByText(/const res = await fetch/i)).toBeInTheDocument()
  })
})
