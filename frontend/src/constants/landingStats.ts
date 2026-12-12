export interface LandingStatItem {
  value: number
  label: string
  detail: string
}

/**
 * Landing page metric highlights.
 *
 * NOTE: These numbers are static constants, NOT fetched from live backend
 * metrics or CI. They must be updated manually whenever providers, routing
 * modes, pipeline layers, or automated test counts change.
 */
export const LANDING_STATS: LandingStatItem[] = [
  { value: 3, label: 'LLM Providers', detail: 'Ollama (local), Gemini, Groq' },
  { value: 6, label: 'Routing Modes', detail: 'auto, latency, cost, reliability, capability, manual' },
  { value: 7, label: 'Pipeline Layers', detail: 'Auth through normalized observability' },
  { value: 511, label: 'Automated Tests', detail: 'Verified across Phases 1–10' },
]
