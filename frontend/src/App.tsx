import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { Toaster } from 'sonner'
import { AuthProvider } from './auth/AuthContext'
import { ThemeProvider, useTheme } from './theme/ThemeContext'
import { TooltipProvider } from './components/ui/Tooltip'
import AppRouter from './router'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (count, err: unknown) => {
        // Don't retry on auth errors
        const e = err as { status?: number }
        if (e?.status === 401 || e?.status === 403) return false
        return count < 2
      },
    },
  },
})

function AppShell() {
  const { theme } = useTheme()

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <AuthProvider>
            <AppRouter />
            <Toaster
              theme={theme}
              position="bottom-right"
              richColors
              closeButton
            />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </MotionConfig>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AppShell />
      </ThemeProvider>
    </QueryClientProvider>
  )
}
