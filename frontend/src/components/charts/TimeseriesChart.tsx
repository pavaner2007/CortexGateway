import { useId, useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import type { TimeseriesBucket } from '../../types/analytics'
import { SkeletonChart } from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'

interface Props {
  data: TimeseriesBucket[]
  loading?: boolean
  bucket?: string
  mode?: 'traffic' | 'cost'
}

function formatTs(ts: string, bucket: string) {
  const d = new Date(ts)
  if (bucket === 'hour') {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export default function TimeseriesChart({
  data,
  loading,
  bucket = 'day',
  mode = 'traffic',
}: Props) {
  const uid = useId()
  const [hidden, setHidden] = useState<Record<string, boolean>>({})

  if (loading) {
    return <SkeletonChart />
  }

  if (!data || data.length === 0) {
    return <EmptyState title="No request data" description="No traffic recorded in this time range" />
  }

  const formatted = data.map(d => ({
    ...d,
    ts: formatTs(d.timestamp, bucket),
  }))

  function toggleSeries(dataKey: unknown) {
    if (typeof dataKey !== 'string') return
    setHidden(prev => ({ ...prev, [dataKey]: !prev[dataKey] }))
  }

  const reqGradId = `gradReq-${uid}`
  const errGradId = `gradErr-${uid}`
  const costGradId = `gradCost-${uid}`

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={formatted} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={reqGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={errGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={costGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
        <XAxis
          dataKey="ts"
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={mode === 'cost' ? 56 : 40}
          tickFormatter={mode === 'cost' ? v => `$${Number(v).toFixed(4)}` : undefined}
        />
        <Tooltip
          formatter={
            mode === 'cost'
              ? v => [`$${Number(v).toFixed(6)}`, 'Cost (USD)']
              : undefined
          }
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
          wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)', paddingTop: 8, cursor: 'pointer' }}
        />
        {mode === 'traffic' ? (
          <>
            <Area
              type="monotone"
              dataKey="request_count"
              name="Requests"
              stroke="#6366f1"
              strokeWidth={2}
              fill={`url(#${reqGradId})`}
              dot={false}
              hide={Boolean(hidden.request_count)}
            />
            <Area
              type="monotone"
              dataKey="error_count"
              name="Errors"
              stroke="#f43f5e"
              strokeWidth={2}
              fill={`url(#${errGradId})`}
              dot={false}
              hide={Boolean(hidden.error_count)}
            />
          </>
        ) : (
          <Area
            type="monotone"
            dataKey="total_cost"
            name="Cost (USD)"
            stroke="#06b6d4"
            strokeWidth={2}
            fill={`url(#${costGradId})`}
            dot={false}
            hide={Boolean(hidden.total_cost)}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  )
}
