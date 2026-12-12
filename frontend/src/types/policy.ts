export type RoutingStrategy =
  | 'manual'
  | 'auto'
  | 'lowest_cost'
  | 'lowest_latency'
  | 'best_available'
  | 'capability_based'

export type BudgetAction = 'BLOCK' | 'WARN' | 'DOWNGRADE'
export type GuardrailMode = 'off' | 'warn' | 'block'

export interface TeamPolicyDocument {
  routing: { strategy: RoutingStrategy }
  fallback: { enabled: boolean }
  budget: { action: BudgetAction }
  cache: { enabled: boolean }
  guardrails?: {
    max_prompt_length: number | null
    pii_detection: GuardrailMode
    injection_detection: GuardrailMode
  }
}

export interface TeamPolicyInput {
  routing?: { strategy: RoutingStrategy }
  fallback?: { enabled: boolean }
  budget?: { action: BudgetAction }
  cache?: { enabled: boolean }
  guardrails?: {
    max_prompt_length?: number | null
    pii_detection?: GuardrailMode
    injection_detection?: GuardrailMode
  }
}

export interface PolicyResponse {
  team_id: string
  policy: TeamPolicyDocument
  source: 'global' | 'team'
  updated_at: string | null
}
