import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { CostGroupItem } from '../../types/analytics'
import { SkeletonChart } from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'

interface Props {
  data: CostGroupItem[]
  loading?: boolean
  groupBy?: string
}

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e']

export default function CostChart({ data, loading, groupBy = 'provider' }: Props) {
  if (loading) {
    return <SkeletonChart />
  }

  if (!data || data.length === 0) {
    return <EmptyState title="No cost data" description="No costs recorded in this time range" />
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
        <XAxis
          dataKey="group_key"
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={56}
          tickFormatter={v => `$${Number(v).toFixed(4)}`}
        />
        <Tooltip
          formatter={(v) => [`$${Number(v).toFixed(6)}`, `Cost (${groupBy})`]}
          contentStyle={{
            background: 'var(--bg-surface-solid)',
            border: '1px solid var(--border-strong)',
            borderRadius: 12,
            color: 'var(--text-primary)',
          }}
          labelStyle={{ color: 'var(--text-secondary)', fontSize: 12 }}
          itemStyle={{ fontSize: 12 }}
        />
        <Bar dataKey="total_cost" name={`Cost by ${groupBy}`} radius={[6, 6, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
