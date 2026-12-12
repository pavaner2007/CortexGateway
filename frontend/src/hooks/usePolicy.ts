import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteTeamPolicy, getTeamPolicy, updateTeamPolicy } from '../api/policy'
import type { TeamPolicyInput } from '../types/policy'

export const policyKeys = {
  detail: (teamId: string) => ['policy', teamId] as const,
}

export function useTeamPolicy(teamId: string) {
  return useQuery({
    queryKey: policyKeys.detail(teamId),
    queryFn: () => getTeamPolicy(teamId),
    enabled: !!teamId,
    staleTime: 30_000,
  })
}

export function useUpdateTeamPolicy(teamId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: TeamPolicyInput) => updateTeamPolicy(teamId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: policyKeys.detail(teamId) })
    },
  })
}

export function useDeleteTeamPolicy(teamId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => deleteTeamPolicy(teamId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: policyKeys.detail(teamId) })
    },
  })
}
