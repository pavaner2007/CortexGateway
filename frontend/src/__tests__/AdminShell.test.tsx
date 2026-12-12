import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { AuthProvider } from '../auth/AuthContext'
import ProtectedRoute from '../auth/ProtectedRoute'
import { ThemeProvider } from '../theme/ThemeContext'
import { TooltipProvider } from '../components/ui/Tooltip'
import AdminLayout from '../components/layout/AdminLayout'
import Login from '../pages/Login'
import { SESSION_KEY } from '../types/auth'

vi.mock('../api/health', () => ({
  fetchHealth: vi.fn().mockResolvedValue({
    status: 'healthy',
    database: 'connected',
    redis: 'connected',
    version: '1.0.0',
  }),
}))

vi.mock('../api/auth', () => ({
  validateApiKey: vi.fn(),
}))

import { validateApiKey } from '../api/auth'

function renderWithProviders(ui: ReactNode, initialPath = '/dashboard') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <ThemeProvider>
        <MotionConfig reducedMotion="always">
          <TooltipProvider>
            <MemoryRouter
              initialEntries={[initialPath]}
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

const ADMIN_SESSION = {
  apiKey: 'cxg_test_admin_key',
  organization_id: 'org-12345678-abcd',
  team_id: 'team-12345678-abcd',
  api_key_id: 'key-12345678-abcd',
  role: 'admin' as const,
}

describe('App Shell, Auth Guard & Command Palette', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('redirects unauthenticated requests from protected routes to /login', () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AdminLayout title="Dashboard">Protected Content</AdminLayout>
            </ProtectedRoute>
          }
        />
      </Routes>,
      '/dashboard',
    )

    expect(screen.getByRole('heading', { name: /sign in with admin key/i })).toBeInTheDocument()
  })

  it('blocks non-admin keys on login and allows admin keys', async () => {
    const user = userEvent.setup()
    const mockValidate = vi.mocked(validateApiKey)
    mockValidate.mockResolvedValueOnce({
      organization_id: 'org-1',
      team_id: 'team-1',
      api_key_id: 'key-1',
      role: 'member',
    })

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<div>Dashboard Ready</div>} />
      </Routes>,
      '/login',
    )

    await user.type(screen.getByLabelText('Admin API Key'), 'cxg_member_key')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/admin key is required/i)

    mockValidate.mockResolvedValueOnce({
      organization_id: 'org-1',
      team_id: 'team-1',
      api_key_id: 'key-2',
      role: 'admin',
    })

    await user.clear(screen.getByLabelText('Admin API Key'))
    await user.type(screen.getByLabelText('Admin API Key'), 'cxg_admin_key')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Dashboard Ready')).toBeInTheDocument()
  })

  it('renders collapsible sidebar, theme toggle, and opens command palette to navigate', async () => {
    const user = userEvent.setup()
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(ADMIN_SESSION))

    renderWithProviders(
      <Routes>
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AdminLayout title="Dashboard">Dashboard Body</AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/providers"
          element={
            <ProtectedRoute>
              <AdminLayout title="Providers">Providers Body</AdminLayout>
            </ProtectedRoute>
          }
        />
      </Routes>,
      '/dashboard',
    )

    expect(screen.getByText('Dashboard Body')).toBeInTheDocument()

    // Collapse sidebar and verify persisted state
    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    expect(localStorage.getItem('cxg_sidebar_collapsed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()

    // Toggle theme from TopBar
    await user.click(screen.getByRole('button', { name: /switch to light mode/i }))
    expect(localStorage.getItem('cxg_theme')).toBe('light')

    // Open Command Palette via Cmd/Ctrl+K and navigate to Providers
    await user.keyboard('{Control>}k{/Control}')
    expect(await screen.findByPlaceholderText(/jump to page or run an action/i)).toBeInTheDocument()

    await user.click(screen.getByText('Provider availability, latency, and error rates'))
    await waitFor(() => {
      expect(screen.getByText('Providers Body')).toBeInTheDocument()
    })
  })
})
