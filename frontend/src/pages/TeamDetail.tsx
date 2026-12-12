import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import AdminLayout from '../components/layout/AdminLayout'
import Button from '../components/ui/Button'
import {
  ApiKeysSection,
  BudgetSection,
  PolicySection,
  RateLimitSection,
} from '../components/teams/TeamSections'
import { useAuth } from '../auth/AuthContext'

export default function TeamDetail() {
  const { teamId } = useParams<{ teamId: string }>()
  const { session } = useAuth()
  const isOwnTeam = session?.team_id === teamId

  if (!teamId) return null

  return (
    <AdminLayout
      title="Team Details"
      subtitle={`Team ${teamId.slice(0, 8)}…`}
      action={
        <Link to="/teams">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
            All Teams
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        <ApiKeysSection teamId={teamId} isOwnTeam={isOwnTeam} />
        <BudgetSection teamId={teamId} />
        <RateLimitSection teamId={teamId} />
        <PolicySection teamId={teamId} />
      </div>
    </AdminLayout>
  )
}
