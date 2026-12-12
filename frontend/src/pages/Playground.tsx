import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react'
import {
  AlertCircle,
  Code2,
  History,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import AdminLayout from '../components/layout/AdminLayout'
import PlaygroundTelemetry from '../components/playground/PlaygroundTelemetry'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card, { CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import CopyButton from '../components/ui/CopyButton'
import Input, { Select, Textarea } from '../components/ui/Input'
import { useProviders } from '../hooks/useAnalytics'
import { useChatCompletion, useRegisteredModels } from '../hooks/usePlayground'
import { ApiRequestError } from '../api/client'
import type { ChatCompletionResponse, RoutingMode } from '../types/chat'
import { cn } from '../lib/cn'

const ROUTING_MODES: { value: RoutingMode; label: string }[] = [
  { value: 'auto', label: 'auto (balanced multi-factor)' },
  { value: 'lowest_latency', label: 'lowest_latency (fastest)' },
  { value: 'lowest_cost', label: 'lowest_cost (cheapest)' },
  { value: 'best_available', label: 'best_available (reliability)' },
  { value: 'capability_based', label: 'capability_based' },
  { value: 'manual', label: 'manual (explicit provider + model)' },
]

const CAPABILITIES = ['text', 'code', 'json', 'vision', 'tools'] as const

const PRESET_PROMPTS = [
  'Explain circuit breakers in 3 bullet points.',
  'Write an async Python retry helper with exponential backoff.',
  'Return valid JSON summarizing 3 LLM routing strategies.',
]

interface HistoryItem {
  id: string
  prompt: string
  response: ChatCompletionResponse
}

export default function Playground() {
  const providersQuery = useProviders()
  const modelsQuery = useRegisteredModels()
  const chatMut = useChatCompletion()

  const [routingMode, setRoutingMode] = useState<RoutingMode>('auto')
  const [provider, setProvider] = useState<string>('')
  const [model, setModel] = useState<string>('auto')
  const [temperature, setTemperature] = useState<number>(0.7)
  const [maxTokensInput, setMaxTokensInput] = useState<string>('512')
  const [failoverEnabled, setFailoverEnabled] = useState<boolean>(true)
  const [capabilities, setCapabilities] = useState<string[]>([])
  const [systemPrompt, setSystemPrompt] = useState<string>(
    'You are a concise, accurate engineering assistant.',
  )
  const [userPrompt, setUserPrompt] = useState<string>(
    'Explain how Cortex Gateway routes LLM requests in 3 short sentences.',
  )
  const [showRawJson, setShowRawJson] = useState(false)
  const [activeResult, setActiveResult] = useState<ChatCompletionResponse | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])

  const providers = providersQuery.data?.providers ?? []
  const registeredModels = useMemo(() => {
    const all = modelsQuery.data?.models ?? []
    if (!provider) return all
    return all.filter(m => m.provider === provider)
  }, [modelsQuery.data?.models, provider])

  function handleModeChange(next: RoutingMode) {
    setRoutingMode(next)
    if (next === 'manual') {
      if (!provider && providers.length > 0) {
        const firstAvail = providers.find(p => p.available)?.name ?? providers[0].name
        setProvider(firstAvail)
      }
      if (model === 'auto' && registeredModels.length > 0) {
        setModel(registeredModels[0].model_name)
      }
    }
  }

  function toggleCapability(cap: string) {
    setCapabilities(prev =>
      prev.includes(cap) ? prev.filter(c => c !== cap) : [...prev, cap],
    )
  }

  async function submitPrompt() {
    const trimmed = userPrompt.trim()
    if (!trimmed) {
      toast.error('Enter a user prompt before sending')
      return
    }
    if (routingMode === 'manual' && (!provider || model === 'auto' || !model.trim())) {
      toast.error('Manual routing requires both a concrete provider and model')
      return
    }

    const messages = [
      ...(systemPrompt.trim() ? [{ role: 'system' as const, content: systemPrompt.trim() }] : []),
      { role: 'user' as const, content: trimmed },
    ]

    const parsedMaxTokens = parseInt(maxTokensInput, 10)
    const resolvedMaxTokens = Number.isFinite(parsedMaxTokens) && parsedMaxTokens > 0 ? parsedMaxTokens : 512

    try {
      const res = await chatMut.mutateAsync({
        provider: provider || null,
        model: model.trim() || 'auto',
        messages,
        routing_mode: routingMode,
        required_capabilities: capabilities.length > 0 ? capabilities : null,
        temperature,
        max_tokens: resolvedMaxTokens,
        failover_enabled: failoverEnabled,
      })

      setActiveResult(res)
      setHistory(prev => [{ id: res.metadata.request_id, prompt: trimmed, response: res }, ...prev].slice(0, 5))
      toast.success(`Completed via ${res.provider} (${res.metadata.latency_ms.toFixed(0)}ms)`)
    } catch (err) {
      if (err instanceof ApiRequestError) {
        toast.error(`${err.code}: ${err.message}`)
      } else {
        toast.error('Request failed')
      }
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    void submitPrompt()
  }

  function handlePromptKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      void submitPrompt()
    }
  }

  function handleReset() {
    setRoutingMode('auto')
    setProvider('')
    setModel('auto')
    setTemperature(0.7)
    setMaxTokensInput('512')
    setFailoverEnabled(true)
    setCapabilities([])
    setActiveResult(null)
    chatMut.reset()
  }

  const assistantText = activeResult?.choices?.[0]?.message?.content ?? ''
  const finishReason = activeResult?.choices?.[0]?.finish_reason ?? null
  const errObj = chatMut.error

  return (
    <AdminLayout
      title="Playground"
      subtitle="Send live test requests through the gateway and inspect routing & cost telemetry"
      action={
        <Button
          variant="outline"
          size="sm"
          onClick={handleReset}
          leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
        >
          Reset
        </Button>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Request Configuration & Prompt */}
        <form onSubmit={handleSubmit} className="xl:col-span-5 space-y-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Routing &amp; Model Parameters</CardTitle>
                <CardDescription>
                  Calls <code className="font-mono text-brand-400">POST /api/v1/chat/completions</code> with your key
                </CardDescription>
              </div>
            </CardHeader>

            <div className="space-y-4">
              <Select
                id="pg-routing-mode"
                label="Routing Mode"
                mono
                value={routingMode}
                onChange={e => handleModeChange(e.target.value as RoutingMode)}
              >
                {ROUTING_MODES.map(m => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </Select>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select
                  id="pg-provider"
                  label="Provider"
                  mono
                  value={provider}
                  onChange={e => setProvider(e.target.value)}
                >
                  <option value="">Auto (Gateway selects)</option>
                  {providers.map(p => (
                    <option key={p.name} value={p.name}>
                      {p.name} {p.available ? '' : '(offline)'}
                    </option>
                  ))}
                </Select>

                <Input
                  id="pg-model"
                  label="Model"
                  mono
                  list="pg-model-suggestions"
                  value={model}
                  onChange={e => setModel(e.target.value)}
                  placeholder="auto or model name"
                />
                <datalist id="pg-model-suggestions">
                  {routingMode !== 'manual' && <option value="auto" />}
                  {registeredModels.map(m => (
                    <option key={m.id} value={m.model_name}>
                      {m.provider} · {m.display_name ?? m.model_name}
                    </option>
                  ))}
                </datalist>
              </div>

              {/* Temperature & Max Tokens */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="pg-temperature" className="text-xs font-medium text-fg-secondary">
                      Temperature
                    </label>
                    <span className="text-xs font-mono text-brand-400 tabular-nums">
                      {temperature.toFixed(1)}
                    </span>
                  </div>
                  <input
                    id="pg-temperature"
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={temperature}
                    onChange={e => setTemperature(parseFloat(e.target.value))}
                    className="w-full accent-brand-500 cursor-pointer"
                  />
                </div>

                <Input
                  id="pg-max-tokens"
                  label="Max Tokens"
                  type="number"
                  min={1}
                  max={8192}
                  step={1}
                  mono
                  value={maxTokensInput}
                  onChange={e => setMaxTokensInput(e.target.value)}
                />
              </div>

              {/* Capabilities + Failover */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-fg-secondary">
                  Required Capabilities (optional)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CAPABILITIES.map(cap => {
                    const active = capabilities.includes(cap)
                    return (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => toggleCapability(cap)}
                        aria-pressed={active}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-mono border transition-colors',
                          active
                            ? 'bg-brand-500/20 text-brand-400 border-brand-500/40'
                            : 'bg-[var(--bg-glass)] text-fg-muted border-[var(--border-subtle)] hover:text-fg',
                        )}
                      >
                        {cap}
                      </button>
                    )
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-fg-secondary cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={failoverEnabled}
                  onChange={e => setFailoverEnabled(e.target.checked)}
                  className="w-4 h-4 rounded accent-brand-500"
                />
                <span>Enable automatic provider failover</span>
              </label>
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <Input
                id="pg-system-prompt"
                label="System Prompt (optional)"
                value={systemPrompt}
                onChange={e => setSystemPrompt(e.target.value)}
                placeholder="System instructions…"
              />

              <Textarea
                id="pg-user-prompt"
                label="User Prompt"
                rows={4}
                value={userPrompt}
                onChange={e => setUserPrompt(e.target.value)}
                onKeyDown={handlePromptKeyDown}
                placeholder="Ask anything through Cortex Gateway…"
                hint="Press Ctrl+Enter (or Cmd+Enter) to send"
              />

              <div className="flex flex-wrap gap-1.5">
                {PRESET_PROMPTS.map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setUserPrompt(preset)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-[var(--bg-glass)] hover:bg-[var(--bg-glass-hover)] border border-[var(--border-subtle)] text-fg-secondary hover:text-fg transition-colors text-left"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <Button
                id="pg-send-button"
                type="submit"
                variant="primary"
                size="lg"
                loading={chatMut.isPending}
                disabled={!userPrompt.trim()}
                leftIcon={<Play className="w-4 h-4" />}
                className="w-full"
              >
                {chatMut.isPending ? 'Executing via Gateway…' : 'Send Request'}
              </Button>
            </div>
          </Card>
        </form>

        {/* Right: Response + Visual Metadata */}
        <div className="xl:col-span-7 space-y-5">
          {errObj && (
            <Card className="border-rose-500/40 bg-rose-500/10" role="alert">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-rose-400">
                    {errObj instanceof ApiRequestError
                      ? `HTTP ${errObj.status} · ${errObj.code}`
                      : 'Request Error'}
                  </p>
                  <p className="text-xs text-fg mt-1 leading-relaxed">
                    {errObj instanceof ApiRequestError
                      ? errObj.message
                      : 'Unable to complete request'}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {activeResult ? (
            <>
              <Card glow>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-400" aria-hidden="true" />
                    <div>
                      <CardTitle>Assistant Response</CardTitle>
                      <CardDescription>
                        Served by <span className="font-mono text-fg">{activeResult.provider}</span> ·{' '}
                        <span className="font-mono">{activeResult.model}</span>
                        {finishReason ? ` · finish: ${finishReason}` : ''}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowRawJson(v => !v)}
                      leftIcon={<Code2 className="w-3.5 h-3.5" />}
                    >
                      {showRawJson ? 'Formatted' : 'Raw JSON'}
                    </Button>
                    <CopyButton
                      value={showRawJson ? JSON.stringify(activeResult, null, 2) : assistantText}
                      label="Copy"
                    />
                  </div>
                </CardHeader>

                {showRawJson ? (
                  <pre className="p-4 rounded-xl bg-[var(--bg-canvas)]/70 border border-[var(--border-subtle)] text-xs font-mono text-fg overflow-x-auto max-h-96">
                    {JSON.stringify(activeResult, null, 2)}
                  </pre>
                ) : (
                  <div className="p-4 rounded-xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)] text-sm text-fg whitespace-pre-wrap leading-relaxed">
                    {assistantText || <span className="text-fg-muted italic">Empty response content</span>}
                  </div>
                )}
              </Card>

              <PlaygroundTelemetry result={activeResult} />
            </>
          ) : (
            <Card className="py-16 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-brand-500/12 border border-brand-500/25 flex items-center justify-center text-brand-400 mb-4">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-fg">Ready to test Cortex Gateway</h2>
              <p className="text-xs text-fg-muted mt-1.5 max-w-md mx-auto leading-relaxed">
                Choose a routing mode, provider, or model on the left and click{' '}
                <strong className="text-fg-secondary">Send Request</strong> to inspect the live
                response, latency, token cost, retries, failover, and cache hit status.
              </p>
            </Card>
          )}

          {history.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-fg-muted" aria-hidden="true" />
                  <CardTitle>Session History ({history.length})</CardTitle>
                </div>
              </CardHeader>
              <div className="space-y-2">
                {history.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveResult(item.response)}
                    className={cn(
                      'w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-3',
                      activeResult?.metadata.request_id === item.id
                        ? 'bg-brand-500/15 border-brand-500/40'
                        : 'bg-[var(--bg-canvas)]/50 border-[var(--border-subtle)] hover:bg-[var(--bg-glass-hover)]',
                    )}
                  >
                    <span className="text-xs text-fg truncate">{item.prompt}</span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant="neutral" mono>
                        {item.response.provider}
                      </Badge>
                      <span className="text-[11px] font-mono text-fg-muted tabular-nums">
                        {item.response.metadata.latency_ms.toFixed(0)}ms
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
