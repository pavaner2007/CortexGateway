import { apiRequest } from './client'
import type {
  ChatCompletionRequest,
  ChatCompletionResponse,
  ModelRegistryListResponse,
} from '../types/chat'

export async function sendChatCompletion(
  body: ChatCompletionRequest,
): Promise<ChatCompletionResponse> {
  return apiRequest<ChatCompletionResponse>('/api/v1/chat/completions', {
    method: 'POST',
    body,
    timeoutMs: 90_000,
  })
}

export async function listRegisteredModels(
  provider?: string,
): Promise<ModelRegistryListResponse> {
  const qs = provider ? `?provider=${encodeURIComponent(provider)}` : ''
  return apiRequest<ModelRegistryListResponse>(`/api/v1/models${qs}`)
}
