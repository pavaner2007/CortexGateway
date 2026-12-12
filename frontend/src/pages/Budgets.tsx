import { Link } from 'react-router-dom'
import { ArrowRight, Wallet } from 'lucide-react'
import AdminLayout from '../components/layout/AdminLayout'
import BudgetBar from '../components/cards/BudgetBar'
import BudgetGauge from '../components/cards/BudgetGauge'
import Badge from '../components/ui/Badge'
import { policyVariant } from '../components/ui/badgeVariants'
import Card from '../components/ui/Card'
import ErrorState from '../components/common/ErrorState'
import EmptyState from '../components/common/EmptyState'
import { SkeletonCard } from '../components/common/Skeleton'
import { useTeams } from '../hooks/useTeams'
import { useBudget } from '../hooks/useBudget'
import { useAuth } from '../auth/AuthContext'
import { ApiRequestError } from '../api/client'

function TeamBudgetCard({ teamId, teamName }: { teamId: string; teamName: string }) {
  const { data, isLoading, isError, error } = useBudget(teamId)
  const is404 = error instanceof ApiRequestError && error.status === 404

  return (
    <Card hover className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            to={`/teams/${teamId}`}
            className="font-semibold text-brand-400 hover:text-brand-300 transition-colors text-sm inline-flex items-center gap-1"
          >
            <span className="truncate">{teamName}</span>
            <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
          </Link>
          <p className="font-mono text-xs text-fg-muted mt-0.5 truncate">{teamId}</p>
        </div>
        {data && (
          <Badge variant={policyVariant(data.policy)} mono>
            {data.policy}
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div className="animate-pulse space-y-2 py-3">
          <div className="h-2 bg-[var(--bg-glass)] rounded w-full" />
          <div className="h-3 bg-[var(--bg-glass)] rounded w-1/2" />
        </div>
      ) : isError && !is404 ? (
        <p className="text-xs text-rose-400">Error loading budget</p>
      ) : !data || is404 ? (
        <div className="py-4 flex items-center gap-3 text-xs text-fg-muted">
          <Wallet className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>No budget configured for this team</span>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <BudgetGauge percentage={data.usage_percentage} />
          <div className="flex-1 w-full min-w-0">
            <BudgetBar
              used={data.current_usage}
              limit={data.limit_amount}
              percentage={data.usage_percentage}
              policy={data.policy}
              label={`${data.period} · Remaining $${data.remaining_amount.toFixed(4)}`}
            />
          </div>
        </div>
      )}
    </Card>
  )
}

export default function Budgets() {
  const { session } = useAuth()
  const orgId = session?.organization_id ?? ''
  const { data, isLoading, isError, refetch } = useTeams(orgId)
  const teams = data?.teams ?? []

  return (
    <AdminLayout title="Budgets" subtitle="Cross-team spending gauges and enforcement policies">
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="Could not load teams" onRetry={refetch} />
      ) : teams.length === 0 ? (
        <EmptyState title="No teams found" description="Create teams to manage budgets" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {teams.map(t => (
            <TeamBudgetCard key={t.id} teamId={t.id} teamName={t.name} />
          ))}
        </div>
      )}
    </AdminLayout>
  )
}
