import { useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import type { LatencyGroupItem } from '../../types/analytics'
import { SkeletonChart } from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'

interface Props {
  data: LatencyGroupItem[]
  loading?: boolean
}

export default function LatencyChart({ data, loading }: Props) {
  const [hidden, setHidden] = useState<Record<string, boolean>>({})

  if (loading) {
    return <SkeletonChart />
  }

  if (!data || data.length === 0) {
    return <EmptyState title="No latency data" description="No requests with latency metrics in this range" />
  }

  const formatted = data.map(d => ({
    provider: d.provider ?? 'unknown',
    Avg: d.avg_latency_ms ?? 0,
    p50: d.p50_latency_ms ?? 0,
    p95: d.p95_latency_ms ?? 0,
    p99: d.p99_latency_ms ?? 0,
  }))

  function toggleSeries(dataKey: unknown) {
    if (typeof dataKey !== 'string') return
    setHidden(prev => ({ ...prev, [dataKey]: !prev[dataKey] }))
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={formatted} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
        <XAxis
          dataKey="provider"
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={52}
          tickFormatter={v => `${v}ms`}
        />
        <Tooltip
          formatter={(v) => [`${Number(v).toFixed(1)}ms`]}
          contentStyle={{
            background: 'var(--bg-surface-solid)',
            border: '1px solid var(--border-strong)',
            borderRadius: 12,
            color: 'var(--text-primary)',
          }}
          labelStyle={{ color: 'var(--text-secondary)', fontSize: 12 }}
          itemStyle={{ fontSize: 12 }}
        />
        <Legend
          onClick={entry => toggleSeries(entry.dataKey)}
          wrapperStyle={{ fontSize: 11, color: 'var(--text-secondary)', paddingTop: 8, cursor: 'pointer' }}
        />
        <Bar dataKey="Avg" fill="#6366f1" fillOpacity={0.8} radius={[3, 3, 0, 0]} hide={Boolean(hidden.Avg)} />
        <Bar dataKey="p50" fill="#8b5cf6" fillOpacity={0.8} radius={[3, 3, 0, 0]} hide={Boolean(hidden.p50)} />
        <Bar dataKey="p95" fill="#f59e0b" fillOpacity={0.8} radius={[3, 3, 0, 0]} hide={Boolean(hidden.p95)} />
        <Bar dataKey="p99" fill="#f43f5e" fillOpacity={0.8} radius={[3, 3, 0, 0]} hide={Boolean(hidden.p99)} />
      </BarChart>
    </ResponsiveContainer>
  )
}
