export type RoutingMode =
  | 'auto'
  | 'manual'
  | 'lowest_cost'
  | 'lowest_latency'
  | 'best_available'
  | 'capability_based'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface ChatCompletionRequest {
  provider?: string | null
  model: string
  messages: ChatMessage[]
  routing_mode?: RoutingMode | null
  required_capabilities?: string[] | null
  temperature?: number | null
  max_tokens?: number | null
  failover_enabled?: boolean | null
}

export interface UsageMetadata {
  prompt_tokens: number | null
  completion_tokens: number | null
  total_tokens: number | null
}

export interface ResponseMetadata {
  request_id: string
  latency_ms: number
  routing_mode: string | null
  selected_provider: string | null
  selected_model: string | null
  original_provider: string | null
  failover_triggered: boolean
  retry_count: number
  failover_attempts: number
  circuit_breaker_state: string | null
  estimated_cost: number | null
  actual_cost: number | null
  remaining_budget: number | null
  budget_warning: boolean
  budget_downgraded: boolean
  rate_limit_remaining: number | null
  cache_hit: boolean
  experiment_id: string | null
  experiment_version: number | null
  experiment_arm: string | null
}

export interface ChatCompletionChoice {
  index: number
  message: {
    role: 'assistant'
    content: string
  }
  finish_reason: string | null
}

export interface ChatCompletionResponse {
  id: string
  object: 'chat.completion'
  created: number
  provider: string
  model: string
  choices: ChatCompletionChoice[]
  usage: UsageMetadata
  metadata: ResponseMetadata
}

export interface RegisteredModel {
  id: string
  provider: string
  model_name: string
  display_name: string | null
  input_cost_per_1k: number
  output_cost_per_1k: number
  capabilities: string[]
  context_window: number
  baseline_latency_ms: number
  enabled: boolean
}

export interface ModelRegistryListResponse {
  models: RegisteredModel[]
  total: number
}
