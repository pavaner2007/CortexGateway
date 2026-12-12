import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listRegisteredModels, sendChatCompletion } from '../api/chat'
import type { ChatCompletionRequest } from '../types/chat'

export function useRegisteredModels(provider?: string) {
  return useQuery({
    queryKey: ['models', 'registry', provider ?? 'all'],
    queryFn: () => listRegisteredModels(provider),
    staleTime: 60_000,
  })
}

export function useChatCompletion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ChatCompletionRequest) => sendChatCompletion(body),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ['analytics'] })
    },
  })
}
