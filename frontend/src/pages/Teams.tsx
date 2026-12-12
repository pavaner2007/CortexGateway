import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Search, Users } from 'lucide-react'
import AdminLayout from '../components/layout/AdminLayout'
import { SkeletonTable } from '../components/common/Skeleton'
import ErrorState from '../components/common/ErrorState'
import EmptyState from '../components/common/EmptyState'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Drawer from '../components/ui/Drawer'
import Input from '../components/ui/Input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table'
import {
  ApiKeysSection,
  BudgetSection,
  PolicySection,
  RateLimitSection,
} from '../components/teams/TeamSections'
import { useTeams } from '../hooks/useTeams'
import { useAuth } from '../auth/AuthContext'
import type { TeamResponse } from '../types/auth'
import { cn } from '../lib/cn'

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' })
}

type DrawerTab = 'keys' | 'budget' | 'limits' | 'policy'

export default function Teams() {
  const { session } = useAuth()
  const orgId = session?.organization_id ?? ''
  const { data, isLoading, isError, refetch } = useTeams(orgId)

  const [search, setSearch] = useState('')
  const [selectedTeam, setSelectedTeam] = useState<TeamResponse | null>(null)
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('keys')

  const teams = useMemo(() => data?.teams ?? [], [data?.teams])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return teams
    return teams.filter(
      t =>
        t.name.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q),
    )
  }, [teams, search])

  function openTeam(team: TeamResponse) {
    setSelectedTeam(team)
    setDrawerTab('keys')
  }

  return (
    <AdminLayout
      title="Teams"
      subtitle={`Organization ${orgId ? `${orgId.slice(0, 8)}…` : '—'}`}
      action={
        <div className="w-full sm:w-64">
          <Input
            aria-label="Filter teams"
            placeholder="Search teams or slugs…"
            leftIcon={<Search className="w-3.5 h-3.5" />}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-9 text-xs"
          />
        </div>
      }
    >
      {isLoading ? (
        <Card>
          <SkeletonTable rows={4} />
        </Card>
      ) : isError ? (
        <ErrorState message="Could not load teams" onRetry={refetch} />
      ) : teams.length === 0 ? (
        <EmptyState
          title="No teams found"
          description="Create your first team via the API"
          icon={<Users className="w-5 h-5" />}
        />
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            title="No matching teams"
            description={`No teams matched "${search}"`}
            action={
              <Button variant="ghost" size="sm" onClick={() => setSearch('')}>
                Clear filter
              </Button>
            }
          />
        </Card>
      ) : (
        <Card padding="none" className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Team</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>ID</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(t => (
                <TableRow
                  key={t.id}
                  interactive
                  onClick={() => openTeam(t)}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-fg">{t.name}</span>
                      {t.id === session?.team_id && (
                        <Badge variant="brand">Your team</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="neutral" mono>
                      {t.slug}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-fg-muted">{fmt(t.created_at)}</TableCell>
                  <TableCell className="font-mono text-xs text-fg-muted">
                    {t.id.slice(0, 8)}…
                  </TableCell>
                  <TableCell className="text-right" onClick={e => e.stopPropagation()}>
                    <div className="inline-flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => openTeam(t)}>
                        Inspect
                      </Button>
                      <Link
                        to={`/teams/${t.id}`}
                        aria-label={`Open ${t.name} full page`}
                        className="p-1.5 rounded-lg text-fg-muted hover:text-brand-400 hover:bg-[var(--bg-glass-hover)] transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Drawer
        open={!!selectedTeam}
        onOpenChange={open => {
          if (!open) setSelectedTeam(null)
        }}
        title={selectedTeam?.name ?? 'Team Details'}
        subtitle={selectedTeam ? `${selectedTeam.slug} · ${selectedTeam.id}` : undefined}
        widthClass="max-w-2xl"
      >
        {selectedTeam && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-glass)] border border-[var(--border-subtle)]"
                role="tablist"
                aria-label="Team configuration sections"
              >
                {(
                  [
                    ['keys', 'API Keys'],
                    ['budget', 'Budget'],
                    ['limits', 'Rate Limits'],
                    ['policy', 'Policy'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={drawerTab === key}
                    onClick={() => setDrawerTab(key)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      drawerTab === key
                        ? 'bg-brand-500/20 text-brand-400 border border-brand-500/40'
                        : 'text-fg-muted hover:text-fg',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <Link
                to={`/teams/${selectedTeam.id}`}
                className="text-xs font-medium text-brand-400 hover:text-brand-300 inline-flex items-center gap-1"
              >
                Full view
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>

            {drawerTab === 'keys' && (
              <ApiKeysSection
                teamId={selectedTeam.id}
                isOwnTeam={session?.team_id === selectedTeam.id}
              />
            )}
            {drawerTab === 'budget' && <BudgetSection teamId={selectedTeam.id} />}
            {drawerTab === 'limits' && <RateLimitSection teamId={selectedTeam.id} />}
            {drawerTab === 'policy' && <PolicySection teamId={selectedTeam.id} />}
          </div>
        )}
      </Drawer>
    </AdminLayout>
  )
}
