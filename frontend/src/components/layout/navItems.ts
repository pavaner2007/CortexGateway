import {
  Activity,
  BarChart3,
  Cpu,
  LayoutDashboard,
  ScrollText,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

export interface NavItemConfig {
  label: string
  to: string
  icon: LucideIcon
  description: string
  shortcut?: string
}

export const ADMIN_NAV_ITEMS: NavItemConfig[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    description: 'Overview KPIs, request volume, and cost summary',
    shortcut: 'G D',
  },
  {
    label: 'Providers',
    to: '/providers',
    icon: Cpu,
    description: 'Provider availability, latency, and error rates',
    shortcut: 'G P',
  },
  {
    label: 'Teams',
    to: '/teams',
    icon: Users,
    description: 'Manage teams, API keys, budgets, and rate limits',
    shortcut: 'G T',
  },
  {
    label: 'Budgets',
    to: '/budgets',
    icon: Wallet,
    description: 'Cross-team spending limits and enforcement policies',
    shortcut: 'G B',
  },
  {
    label: 'Analytics',
    to: '/analytics',
    icon: BarChart3,
    description: 'Timeseries, cost breakdowns, percentiles, and fallbacks',
    shortcut: 'G A',
  },
  {
    label: 'Logs',
    to: '/logs',
    icon: ScrollText,
    description: 'Filterable request logs and execution trace details',
    shortcut: 'G L',
  },
  {
    label: 'Playground',
    to: '/playground',
    icon: Sparkles,
    description: 'Send live test prompts and inspect gateway telemetry',
    shortcut: 'G X',
  },
]

export const STATUS_NAV_ICON = Activity
