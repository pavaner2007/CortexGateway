import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from '../auth/ProtectedRoute'
import ErrorBoundary from '../components/common/ErrorBoundary'
import Spinner from '../components/common/Spinner'

const Landing = lazy(() => import('../pages/Landing'))
const Login = lazy(() => import('../pages/Login'))
const Dashboard = lazy(() => import('../pages/Dashboard'))
const Providers = lazy(() => import('../pages/Providers'))
const Teams = lazy(() => import('../pages/Teams'))
const TeamDetail = lazy(() => import('../pages/TeamDetail'))
const Budgets = lazy(() => import('../pages/Budgets'))
const Analytics = lazy(() => import('../pages/Analytics'))
const Logs = lazy(() => import('../pages/Logs'))
const Playground = lazy(() => import('../pages/Playground'))

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas text-fg">
      <Spinner size="lg" />
    </div>
  )
}

export default function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* Protected admin routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <Dashboard />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/providers"
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <Providers />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/teams"
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <Teams />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/teams/:teamId"
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <TeamDetail />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/budgets"
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <Budgets />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <Analytics />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/logs"
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <Logs />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/playground"
          element={
            <ProtectedRoute>
              <ErrorBoundary>
                <Playground />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
