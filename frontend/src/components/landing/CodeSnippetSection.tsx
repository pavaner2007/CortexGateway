import { useState } from 'react'
import { motion } from 'framer-motion'
import { Terminal } from 'lucide-react'
import { cn } from '../../lib/cn'
import CopyButton from '../ui/CopyButton'

type LangKey = 'curl' | 'python' | 'javascript'

interface SnippetTab {
  key: LangKey
  label: string
  filename: string
  code: string
}

const SNIPPETS: SnippetTab[] = [
  {
    key: 'curl',
    label: 'curl',
    filename: 'terminal',
    code: `curl -X POST http://localhost:8000/api/v1/chat/completions \\
  -H "Authorization: Bearer cxg_your_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "auto",
    "routing_mode": "auto",
    "messages": [
      { "role": "user", "content": "Summarize our latency SLOs." }
    ]
  }'`,
  },
  {
    key: 'python',
    label: 'Python',
    filename: 'client.py',
    code: `import httpx

response = httpx.post(
    "http://localhost:8000/api/v1/chat/completions",
    headers={"Authorization": "Bearer cxg_your_api_key"},
    json={
        "model": "auto",
        "routing_mode": "auto",
        "messages": [
            {"role": "user", "content": "Summarize our latency SLOs."}
        ],
    },
    timeout=30.0,
)
data = response.json()
print(data["provider"], data["model"], data["metadata"]["latency_ms"])`,
  },
  {
    key: 'javascript',
    label: 'JavaScript',
    filename: 'client.mjs',
    code: `const res = await fetch("http://localhost:8000/api/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": "Bearer cxg_your_api_key",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "auto",
    routing_mode: "auto",
    messages: [
      { role: "user", content: "Summarize our latency SLOs." },
    ],
  }),
});

const data = await res.json();
console.log(data.provider, data.model, data.metadata.actual_cost);`,
  },
]

export function CodeSnippetSection() {
  const [activeTab, setActiveTab] = useState<LangKey>('curl')
  const current = SNIPPETS.find(s => s.key === activeTab) ?? SNIPPETS[0]

  return (
    <section id="quickstart" className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-2xl mx-auto mb-10"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mb-2">
            Developer Quickstart
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-fg tracking-tight">
            One API contract for every model
          </h2>
          <p className="text-sm sm:text-base text-fg-secondary mt-3">
            Send requests with <code className="font-mono text-brand-400">model: &quot;auto&quot;</code> and
            let Cortex Gateway handle scoring, failover, rate limits, and cost attribution.
          </p>
        </motion.div>

        <div className="glass-card overflow-hidden shadow-glow-brand">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)]">
            <div className="flex items-center gap-1" role="tablist" aria-label="Code example language">
              {SNIPPETS.map(tab => {
                const selected = tab.key === activeTab
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      selected
                        ? 'bg-brand-500/20 text-brand-400 border border-brand-500/40'
                        : 'text-fg-secondary hover:text-fg',
                    )}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-fg-muted">
                <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                {current.filename}
              </span>
              <CopyButton value={current.code} label="Copy" toastMessage={`${current.label} snippet copied`} />
            </div>
          </div>

          <pre className="p-5 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-fg bg-[var(--bg-canvas)]/70">
            <code>{current.code}</code>
          </pre>
        </div>
      </div>
    </section>
  )
}

export default CodeSnippetSection
