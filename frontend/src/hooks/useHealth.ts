import { useQuery } from '@tanstack/react-query'
import { fetchHealth, type HealthData } from '../api/health'

export function useHealth() {
  return useQuery<HealthData>({
    queryKey: ['system', 'health'],
    queryFn: fetchHealth,
    staleTime: 20_000,
    refetchInterval: 30_000,
    retry: 1,
  })
}
