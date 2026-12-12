import { apiRequest } from './client'
import type { PolicyResponse, TeamPolicyInput } from '../types/policy'

export async function getTeamPolicy(teamId: string): Promise<PolicyResponse> {
  return apiRequest<PolicyResponse>(`/api/v1/teams/${teamId}/policy`)
}

export async function updateTeamPolicy(
  teamId: string,
  body: TeamPolicyInput,
): Promise<PolicyResponse> {
  return apiRequest<PolicyResponse>(`/api/v1/teams/${teamId}/policy`, {
    method: 'PUT',
    body,
  })
}

export async function deleteTeamPolicy(teamId: string): Promise<void> {
  return apiRequest<void>(`/api/v1/teams/${teamId}/policy`, { method: 'DELETE' })
}
